plugins {
    id("com.android.application")
}

android {
    namespace = "app.giapponese.jlpt"
    compileSdk = 37

    defaultConfig {
        applicationId = "app.giapponese.jlpt"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0.0"
    }

    // Firma di rilascio facoltativa tramite variabili d'ambiente (segreti CI).
    val ks = System.getenv("GIAPPONESE_KEYSTORE")
    signingConfigs {
        if (ks != null && file(ks).exists()) {
            create("release") {
                storeFile = file(ks)
                storePassword = System.getenv("GIAPPONESE_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("GIAPPONESE_KEY_ALIAS")
                keyPassword = System.getenv("GIAPPONESE_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        getByName("release") {
            isMinifyEnabled = false
            if (ks != null && file(ks).exists()) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    lint {
        abortOnError = true
        checkReleaseBuilds = false
        disable += setOf("SetJavaScriptEnabled", "JavascriptInterface", "OldTargetApi", "GradleDependency")
    }
}

// Copia l'app web (già verificata dagli agenti) negli asset dell'APK.
val copyWeb by tasks.registering(Copy::class) {
    from(rootProject.file("../web"))
    into(layout.projectDirectory.dir("src/main/assets/www"))
    doFirst {
        if (!rootProject.file("../web/content/lexicon.json").exists()) {
            throw GradleException("Contenuti mancanti: eseguire prima 'node tools/build-content.mjs'")
        }
    }
}
tasks.named("preBuild") { dependsOn(copyWeb) }
