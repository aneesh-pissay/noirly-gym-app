package com.noirly.gym.video

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.ActivityInfo
import android.graphics.Color
import android.net.Uri
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.facebook.react.uimanager.ThemedReactContext

/**
 * Noirly Gym's own video view: a plain Android WebView that shows YouTube's official embed
 * player for one video. No third-party player library, and the video stream is never fetched
 * or decoded by the app; YouTube's player does that inside the WebView, as YouTube allows.
 */
@SuppressLint("SetJavaScriptEnabled", "ViewConstructor")
class YouTubeEmbedView(private val reactContext: ThemedReactContext) : FrameLayout(reactContext) {

  private val webView = WebView(reactContext)
  private var videoId: String? = null
  private var fullscreenView: View? = null
  private var fullscreenCallback: WebChromeClient.CustomViewCallback? = null
  private var orientationBeforeFullscreen: Int? = null

  init {
    setBackgroundColor(Color.BLACK)
    webView.setBackgroundColor(Color.BLACK)
    webView.settings.apply {
      javaScriptEnabled = true
      domStorageEnabled = true
      mediaPlaybackRequiresUserGesture = false
      loadWithOverviewMode = true
      useWideViewPort = true
      setSupportMultipleWindows(false)
    }
    webView.webViewClient =
      object : WebViewClient() {
        // Tapping the YouTube logo or title tries to leave the player. Open those in the
        // YouTube app or the browser instead of inside the embed.
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
          val url = request.url
          val host = url.host ?: return true
          if (request.isForMainFrame && !host.endsWith(APP_HOST)) {
            openExternally(url)
            return true
          }
          return false
        }
      }
    webView.webChromeClient =
      object : WebChromeClient() {
        override fun onShowCustomView(view: View, callback: CustomViewCallback) {
          val decor = activityDecor() ?: return callback.onCustomViewHidden()
          fullscreenView = view
          fullscreenCallback = callback
          decor.addView(
            view,
            ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT),
          )
          enterLandscape()
        }

        override fun onHideCustomView() {
          exitFullscreen()
        }
      }
    addView(webView, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
  }

  fun setVideoId(id: String?) {
    if (id == videoId) return
    videoId = id
    if (id.isNullOrBlank() || !VIDEO_ID.matches(id)) {
      webView.loadUrl("about:blank")
      return
    }
    webView.loadDataWithBaseURL(BASE_URL, embedHtml(id), "text/html", "utf-8", null)
  }

  fun release() {
    exitFullscreen()
    webView.stopLoading()
    webView.loadUrl("about:blank")
    webView.destroy()
  }

  private fun exitFullscreen() {
    val view = fullscreenView ?: return
    activityDecor()?.removeView(view)
    fullscreenView = null
    fullscreenCallback?.onCustomViewHidden()
    fullscreenCallback = null
    restoreOrientation()
  }

  /**
   * Auto-rotate: YouTube's full-screen button turns the screen to landscape, following the
   * sensor between the two landscape sides, and hides the status and navigation bars.
   */
  private fun enterLandscape() {
    val activity = reactContext.currentActivity ?: return
    if (orientationBeforeFullscreen == null) {
      orientationBeforeFullscreen = activity.requestedOrientation
    }
    activity.requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
    WindowCompat.getInsetsController(activity.window, activity.window.decorView).apply {
      systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
      hide(WindowInsetsCompat.Type.systemBars())
    }
  }

  private fun restoreOrientation() {
    val previous = orientationBeforeFullscreen ?: return
    orientationBeforeFullscreen = null
    val activity = reactContext.currentActivity ?: return
    activity.requestedOrientation = previous
    WindowCompat.getInsetsController(activity.window, activity.window.decorView)
      .show(WindowInsetsCompat.Type.systemBars())
  }

  private fun activityDecor(): ViewGroup? =
    reactContext.currentActivity?.window?.decorView as? ViewGroup

  private fun openExternally(uri: Uri) {
    val intent = Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    try {
      reactContext.startActivity(intent)
    } catch (e: ActivityNotFoundException) {
      // No app can open it; stay on the player.
    }
  }

  companion object {
    /** YouTube video ids are 11 characters of letters, digits, '-' and '_'. */
    private val VIDEO_ID = Regex("^[A-Za-z0-9_-]{11}$")

    /** YouTube asks embedded players in apps to send the app id as the page origin. */
    private const val APP_HOST = "com.noirly.gym"
    private const val BASE_URL = "https://$APP_HOST"

    fun embedHtml(id: String): String =
      """
      <!DOCTYPE html>
      <html><head>
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
      <style>html,body{margin:0;padding:0;height:100%;background:#000;overflow:hidden}
      iframe{position:absolute;inset:0;width:100%;height:100%;border:0}</style>
      </head><body>
      <iframe src="https://www.youtube-nocookie.com/embed/$id?playsinline=1&rel=0&modestbranding=1&origin=$BASE_URL"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </body></html>
      """.trimIndent()
  }
}
