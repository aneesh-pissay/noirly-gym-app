package com.noirly.gym

import android.app.AlarmManager
import android.app.PendingIntent
import android.app.TimePickerDialog
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.text.format.DateFormat
import androidx.core.app.NotificationChannelCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.noirly.gym.specs.NativeRemindersSpec
import java.text.SimpleDateFormat
import java.util.Locale
import org.json.JSONArray
import org.json.JSONObject

/**
 * The reminders are saved as local times, and only the next one is set as an alarm: showing it sets
 * the one after it. Android drops alarms on a restart, so [ReminderReceiver] sets it again then.
 */
object Reminders {
  private const val CHANNEL = "training"
  private const val NOTIFICATION = 1
  private const val LIST = "list"
  const val SHOW = "com.noirly.gym.SHOW_REMINDER"
  private const val WINDOW_MS = 10 * 60 * 1000L
  /** A phone that was off at the time still shows the reminder if it is not much later. */
  private const val LATE_MS = 2 * 60 * 60 * 1000L

  private fun saved(context: Context) =
      context.getSharedPreferences("reminders", Context.MODE_PRIVATE)

  private fun list(context: Context): List<JSONObject> {
    val all = JSONArray(saved(context).getString(LIST, "[]"))
    return (0 until all.length()).map { all.getJSONObject(it) }
  }

  private fun timeOf(reminder: JSONObject): Long =
      SimpleDateFormat("yyyy-MM-dd'T'HH:mm", Locale.US).parse(reminder.getString("at"))!!.time

  fun replace(context: Context, json: String) {
    val now = System.currentTimeMillis()
    val all = JSONArray(json)
    val ahead = JSONArray()
    for (i in 0 until all.length()) {
      val reminder = all.getJSONObject(i)
      if (timeOf(reminder) > now) ahead.put(reminder)
    }
    saved(context).edit().putString(LIST, ahead.toString()).apply()
    if (ahead.length() == 0 || !isToday(ahead.getJSONObject(0))) {
      // Today is a rest day, is done, or has no reminder any more.
      NotificationManagerCompat.from(context).cancel(NOTIFICATION)
    }
    setNext(context)
  }

  private fun isToday(reminder: JSONObject) =
      reminder.getString("at").startsWith(
          SimpleDateFormat("yyyy-MM-dd", Locale.US).format(System.currentTimeMillis()))

  fun setNext(context: Context) {
    val alarms = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val (soon, asleep) =
        listOf(0, 1).map {
          PendingIntent.getBroadcast(
              context,
              it,
              Intent(context, ReminderReceiver::class.java).setAction(SHOW),
              PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        }
    alarms.cancel(soon)
    alarms.cancel(asleep)
    val next = list(context).minOfOrNull(::timeOf) ?: return
    // An exact alarm would need another permission. The first comes within 10 minutes, but not
    // while the phone is in deep sleep; the second does, within an hour. Only one of them shows it.
    alarms.setWindow(AlarmManager.RTC_WAKEUP, next, WINDOW_MS, soon)
    alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, asleep)
  }

  /** Shows the reminder that is due, if any, and drops the ones that have passed. */
  fun showDue(context: Context) {
    val now = System.currentTimeMillis()
    val (passed, ahead) = list(context).partition { timeOf(it) <= now }
    saved(context).edit().putString(LIST, JSONArray(ahead).toString()).apply()
    passed.maxByOrNull(::timeOf)?.let { if (now - timeOf(it) < LATE_MS) show(context, it) }
    setNext(context)
  }

  fun allowed(context: Context): Boolean {
    val notifications = NotificationManagerCompat.from(context)
    notifications.createNotificationChannel(
        NotificationChannelCompat.Builder(CHANNEL, NotificationManagerCompat.IMPORTANCE_DEFAULT)
            .setName("Training reminders")
            .build())
    return notifications.areNotificationsEnabled() &&
        notifications.getNotificationChannelCompat(CHANNEL)?.importance !=
            NotificationManagerCompat.IMPORTANCE_NONE
  }

  private fun show(context: Context, reminder: JSONObject) {
    if (!allowed(context)) return
    val open =
        PendingIntent.getActivity(
            context,
            0,
            context.packageManager.getLaunchIntentForPackage(context.packageName),
            PendingIntent.FLAG_IMMUTABLE)
    val notification =
        NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_reminder)
            .setContentTitle(reminder.getString("title"))
            .setContentText(reminder.getString("text"))
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
    try {
      NotificationManagerCompat.from(context).notify(NOTIFICATION, notification)
    } catch (_: SecurityException) {
      // Notifications were turned off just now.
    }
  }
}

class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      Reminders.SHOW,
      Intent.ACTION_BOOT_COMPLETED,
      Intent.ACTION_MY_PACKAGE_REPLACED -> Reminders.showDue(context)
      Intent.ACTION_TIMEZONE_CHANGED,
      Intent.ACTION_TIME_CHANGED -> Reminders.setNext(context)
    }
  }
}

class RemindersModule(private val context: ReactApplicationContext) : NativeRemindersSpec(context) {
  override fun set(reminders: String) = Reminders.replace(context, reminders)

  override fun allowed(promise: Promise) = promise.resolve(Reminders.allowed(context))

  override fun pickTime(minutes: Double, promise: Promise) {
    val activity = context.currentActivity ?: return promise.resolve(-1.0)
    activity.runOnUiThread {
      var picked = -1.0
      val start = minutes.toInt()
      TimePickerDialog(
              activity,
              { _, hour, minute -> picked = (hour * 60 + minute).toDouble() },
              start / 60,
              start % 60,
              DateFormat.is24HourFormat(activity))
          .apply { setOnDismissListener { promise.resolve(picked) } }
          .show()
    }
  }
}

class RemindersPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      if (name == NativeRemindersSpec.NAME) RemindersModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf(
        NativeRemindersSpec.NAME to
            ReactModuleInfo(
                NativeRemindersSpec.NAME,
                RemindersModule::class.java.name,
                false,
                false,
                false,
                true))
  }
}
