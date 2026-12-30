# R8 keep rules for Capacitor WebView bridge and native plugins.
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class io.github.abdulaizat.almathurat.** { *; }
-keep class androidx.core.content.FileProvider { *; }
-keepattributes Signature,InnerClasses,EnclosingMethod
-keepattributes *Annotation*
-dontwarn com.getcapacitor.**
