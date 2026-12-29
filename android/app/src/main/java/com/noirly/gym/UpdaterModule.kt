package com.noirly.gym

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.SystemClock
import androidx.core.content.FileProvider
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.noirly.gym.specs.NativeUpdaterSpec
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.concurrent.thread

private fun updatesFolder(context: Context) = File(context.cacheDir, "updates")

/** Android calls this as soon as an update is installed, even if the app is not opened. */
class UpdatedReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) {
      updatesFolder(context).deleteRecursively()
    }
  }
}

/**
 * Downloads a newer APK from the GitHub releases and hands it to Android's installer. Android
 * itself refuses an APK that is older or signed with a different key.
 */
class UpdaterModule(private val context: ReactApplicationContext) : NativeUpdaterSpec(context) {
  private val folder = updatesFolder(context)
  private val apk = File(folder, "noirly-gym.apk")
  private val part = File(folder, "noirly-gym.part")

  init {
    // Frees the space of a download that was cut off, and of an APK from before the last install.
    part.delete()
    val installed = context.packageManager.getPackageInfo(context.packageName, 0).lastUpdateTime
    if (apk.lastModified() < installed) apk.delete()
  }

  override fun getTypedExportedConstants(): Map<String, Any> =
      mapOf("build" to BuildConfig.VERSION_CODE.toDouble())

  override fun download(url: String, sha256: String, promise: Promise) {
    thread(name = "updater") {
      try {
        require(url.startsWith("https://")) { "Updates only come over https" }
        folder.mkdirs()
        // A finished download is only ever renamed into place, so a cut-off one is never installed.
        if (!apk.exists() || hash(apk) != sha256) {
          apk.delete()
          fetch(url, part)
          if (hash(part) != sha256) throw IOException("The file is not the published one")
          if (!part.renameTo(apk)) throw IOException("Could not save the file")
        }
        promise.resolve(null)
      } catch (e: Exception) {
        part.delete()
        promise.reject("download_failed", e)
      }
    }
  }

  override fun install(promise: Promise) {
    try {
      val uri = FileProvider.getUriForFile(context, "${context.packageName}.updates", apk)
      context.startActivity(
          Intent(Intent.ACTION_VIEW)
              .setDataAndType(uri, "application/vnd.android.package-archive")
              .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("install_failed", e)
    }
  }

  override fun clear() {
    folder.deleteRecursively()
  }

  private fun fetch(url: String, to: File) {
    val connection = URL(url).openConnection() as HttpURLConnection
    connection.connectTimeout = 20_000
    connection.readTimeout = 30_000
    try {
      if (connection.responseCode != 200) throw IOException("HTTP ${connection.responseCode}")
      val total = connection.contentLengthLong
      var done = 0L
      var told = 0L
      connection.inputStream.use { input ->
        to.outputStream().use { output ->
          val buffer = ByteArray(64 * 1024)
          while (true) {
            val n = input.read(buffer)
            if (n < 0) break
            output.write(buffer, 0, n)
            done += n
            val now = SystemClock.elapsedRealtime()
            if (total > 0 && now - told > 250) {
              told = now
              emitOnProgress(done.toDouble() / total)
            }
          }
        }
      }
    } finally {
      connection.disconnect()
    }
  }

  private fun hash(file: File): String {
    val digest = MessageDigest.getInstance("SHA-256")
    file.inputStream().use { input ->
      val buffer = ByteArray(64 * 1024)
      while (true) {
        val n = input.read(buffer)
        if (n < 0) break
        digest.update(buffer, 0, n)
      }
    }
    return digest.digest().joinToString("") { "%02x".format(it) }
  }
}

class UpdaterPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      if (name == NativeUpdaterSpec.NAME) UpdaterModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(
        NativeUpdaterSpec.NAME to
            ReactModuleInfo(
                NativeUpdaterSpec.NAME, UpdaterModule::class.java.name, false, false, false, true))
  }
}
