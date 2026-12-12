# Production R8 Optimization & ProGuard Rules for Soil Mates

# Preserve Capacitor core bridge and native plugins
-keep class com.getcapacitor.** { *; }
-keep interface com.getcapacitor.** { *; }
-keep class com.soilmates.app.** { *; }

# Preserve Aparajita Biometric Auth plugin & Android KeyStore
-keep class com.aparajita.capacitor.biometricauth.** { *; }
-keep class androidx.biometric.** { *; }

# Preserve WebView JavaScript Interfaces and WebKit callbacks
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class android.webkit.** { *; }

# Preserve Native JNI interfaces
-keepclasseswithmembernames class * {
    native <methods>;
}

# Preserve Reflection & Annotations required for R8 optimization
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-dontwarn com.getcapacitor.**
-dontwarn androidx.**

