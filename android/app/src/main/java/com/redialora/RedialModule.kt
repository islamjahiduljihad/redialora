package com.redialora

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.database.Cursor
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.provider.ContactsContract
import android.telecom.TelecomManager
import android.telephony.PhoneStateListener
import android.telephony.SubscriptionManager
import android.telephony.TelephonyCallback
import android.telephony.TelephonyManager
import androidx.core.app.ActivityCompat
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class RedialModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private var telephonyManager: TelephonyManager? = null
    private var telecomManager: TelecomManager? = null
    private var subscriptionManager: SubscriptionManager? = null
    private var audioManager: AudioManager? = null
    private var telephonyCallback: TelephonyCallback? = null
    private var phoneStateListener: PhoneStateListener? = null

    init {
        telephonyManager = reactContext.getSystemService(Context.TELEPHONY_SERVICE) as? TelephonyManager
        telecomManager = reactContext.getSystemService(Context.TELECOM_SERVICE) as? TelecomManager
        subscriptionManager = reactContext.getSystemService(Context.TELEPHONY_SUBSCRIPTION_SERVICE) as? SubscriptionManager
        audioManager = reactContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
    }

    override fun getName(): String = "RedialModule"

    private fun sendEvent(eventName: String, params: WritableMap) {
        if (reactContext.hasActiveCatalystInstance()) {
            reactContext
                .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                .emit(eventName, params)
        }
    }

    // 1. Get Real Active SIM Cards & Carrier Names (Grameenphone, Robi, Airtel, etc.)
    @ReactMethod
    fun getActiveSims(promise: Promise) {
        try {
            val simArray = Arguments.createArray()
            if (ActivityCompat.checkSelfPermission(reactContext, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) {
                promise.resolve(simArray)
                return
            }

            val activeList = subscriptionManager?.activeSubscriptionInfoList
            if (activeList != null) {
                for (info in activeList) {
                    val simMap = Arguments.createMap().apply {
                        putInt("slotIndex", info.simSlotIndex)
                        putInt("subscriptionId", info.subscriptionId)
                        val carrier = info.carrierName?.toString()?.takeIf { it.isNotBlank() }
                            ?: info.displayName?.toString()
                            ?: "SIM ${info.simSlotIndex + 1}"
                        putString("carrierName", carrier)
                        putString("number", info.number ?: "")
                    }
                    simArray.pushMap(simMap)
                }
            }
            promise.resolve(simArray)
        } catch (e: Exception) {
            promise.resolve(Arguments.createArray())
        }
    }

    // 2. Start Call with Specific SIM Slot
    @ReactMethod
    fun startCall(phoneNumber: String, simSlot: Int, promise: Promise) {
        try {
            if (ActivityCompat.checkSelfPermission(reactContext, Manifest.permission.CALL_PHONE) != PackageManager.PERMISSION_GRANTED) {
                promise.reject("PERMISSION_DENIED", "CALL_PHONE permission not granted")
                return
            }

            val uri = Uri.fromParts("tel", phoneNumber, null)
            val intent = Intent(Intent.ACTION_CALL, uri).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }

            if (simSlot >= 0 && ActivityCompat.checkSelfPermission(reactContext, Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
                val accounts = telecomManager?.callCapablePhoneAccounts
                if (accounts != null && simSlot < accounts.size) {
                    intent.putExtra(TelecomManager.EXTRA_PHONE_ACCOUNT_HANDLE, accounts[simSlot])
                }
            }

            reactContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("CALL_ERROR", e.message)
        }
    }

    // 3. Programmatically End Call
    @ReactMethod
    fun endCall(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                if (ActivityCompat.checkSelfPermission(reactContext, Manifest.permission.ANSWER_PHONE_CALLS) != PackageManager.PERMISSION_GRANTED) {
                    promise.resolve(false)
                    return
                }
                val ended = telecomManager?.endCall() ?: false
                promise.resolve(ended)
            } else {
                promise.resolve(false)
            }
        } catch (e: Exception) {
            promise.resolve(false)
        }
    }

    // 4. Speakerphone Control
    @ReactMethod
    fun setSpeakerphoneOn(enable: Boolean) {
        try {
            audioManager?.let {
                it.mode = AudioManager.MODE_IN_CALL
                it.isSpeakerphoneOn = enable
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    // 5. Call State Listener
    @ReactMethod
    fun startCallStateListener() {
        if (ActivityCompat.checkSelfPermission(reactContext, Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) {
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            telephonyCallback = object : TelephonyCallback(), TelephonyCallback.CallStateListener {
                override fun onCallStateChanged(state: Int) {
                    emitCallState(state)
                }
            }
            telephonyManager?.registerTelephonyCallback(
                reactContext.mainExecutor,
                telephonyCallback as TelephonyCallback
            )
        } else {
            @Suppress("DEPRECATION")
            phoneStateListener = object : PhoneStateListener() {
                override fun onCallStateChanged(state: Int, phoneNumber: String?) {
                    emitCallState(state)
                }
            }
            @Suppress("DEPRECATION")
            telephonyManager?.listen(phoneStateListener, PhoneStateListener.LISTEN_CALL_STATE)
        }
    }

    @ReactMethod
    fun stopCallStateListener() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                telephonyCallback?.let { telephonyManager?.unregisterTelephonyCallback(it) }
            } else {
                @Suppress("DEPRECATION")
                phoneStateListener?.let { telephonyManager?.listen(it, PhoneStateListener.LISTEN_NONE) }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    private fun emitCallState(state: Int) {
        val stateStr = when (state) {
            TelephonyManager.CALL_STATE_IDLE -> "IDLE"
            TelephonyManager.CALL_STATE_RINGING -> "RINGING"
            TelephonyManager.CALL_STATE_OFFHOOK -> "OFFHOOK"
            else -> "UNKNOWN"
        }
        val map = Arguments.createMap().apply {
            putString("state", stateStr)
        }
        sendEvent("onCallStateChanged", map)
    }

    // 6. Get Device Contacts
    @ReactMethod
    fun getDeviceContacts(promise: Promise) {
        try {
            if (ActivityCompat.checkSelfPermission(reactContext, Manifest.permission.READ_CONTACTS) != PackageManager.PERMISSION_GRANTED) {
                promise.resolve(Arguments.createArray())
                return
            }

            val contactsList = Arguments.createArray()
            val seenNumbers = mutableSetOf<String>()
            val resolver = reactContext.contentResolver

            val cursor: Cursor? = resolver.query(
                ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                arrayOf(
                    ContactsContract.CommonDataKinds.Phone._ID,
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                    ContactsContract.CommonDataKinds.Phone.NUMBER
                ),
                null,
                null,
                ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
            )

            cursor?.use {
                val idIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone._ID)
                val nameIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME)
                val numIdx = it.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER)

                while (it.moveToNext()) {
                    val id = if (idIdx >= 0) it.getString(idIdx) else ""
                    val name = if (nameIdx >= 0) it.getString(nameIdx) ?: "Unknown" else "Unknown"
                    val rawNumber = if (numIdx >= 0) it.getString(numIdx) ?: "" else ""
                    val cleanNumber = rawNumber.replace(Regex("[^0-9+*#]"), "")

                    if (cleanNumber.isNotEmpty() && !seenNumbers.contains(cleanNumber)) {
                        seenNumbers.add(cleanNumber)
                        val map = Arguments.createMap().apply {
                            putString("id", id)
                            putString("name", name)
                            putString("phoneNumber", cleanNumber)
                        }
                        contactsList.pushMap(map)
                    }
                }
            }
            promise.resolve(contactsList)
        } catch (e: Exception) {
            promise.resolve(Arguments.createArray())
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {}

    @ReactMethod
    fun removeListeners(count: Int) {}
}