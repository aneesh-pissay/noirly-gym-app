package com.noirly.gym.video

import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp

/** Exposes [YouTubeEmbedView] to JavaScript as `NoirlyYouTubeView`. */
class YouTubeEmbedViewManager : SimpleViewManager<YouTubeEmbedView>() {

  override fun getName(): String = NAME

  override fun createViewInstance(context: ThemedReactContext): YouTubeEmbedView =
    YouTubeEmbedView(context)

  @ReactProp(name = "videoId")
  fun setVideoId(view: YouTubeEmbedView, videoId: String?) {
    view.setVideoId(videoId)
  }

  override fun onDropViewInstance(view: YouTubeEmbedView) {
    view.release()
    super.onDropViewInstance(view)
  }

  companion object {
    const val NAME = "NoirlyYouTubeView"
  }
}
