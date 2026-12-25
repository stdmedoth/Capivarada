import java.security.KeyStore

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "app.capivarada"
    compileSdk = 36

    defaultConfig {
        applicationId = "app.capivarada"
        minSdk = 26
        targetSdk = 36
        // O número precisa sempre crescer.
        val vez = System.getenv("GITHUB_RUN_NUMBER")?.toInt() ?: 0
        versionCode = 1 + vez
        versionName = "1.0.$vez"
        // Endereço deste código, mostrado nos créditos do app.
        val codigo = System.getenv("GITHUB_REPOSITORY") ?: ""
        buildConfigField("String", "CODIGO", "\"$codigo\"")
        // Página que os convites abrem. Sem a variável PAGINA, é a do GitHub Pages deste repositório.
        val padrao = if ('/' in codigo) "https://${codigo.substringBefore('/').lowercase()}.github.io/${codigo.substringAfter('/')}/" else ""
        val pagina = System.getenv("PAGINA").orEmpty().ifBlank { padrao }
        buildConfigField("String", "PAGINA", "\"$pagina\"")
        // E-mail que aparece em Relatar problema. Só entra se tiver cara de e-mail.
        val contato = System.getenv("CONTATO").orEmpty().trim().takeIf { Regex("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+").matches(it) }.orEmpty()
        buildConfigField("String", "CONTATO", "\"$contato\"")
    }

    buildFeatures { buildConfig = true }

    // A mesma chave em todo build: sem isso o Android recusa instalar a versão nova por cima da antiga.
    // Ela não fica no código. O GitHub entrega o arquivo e a senha pelos segredos CHAVE_P12 e CHAVE_SENHA.
    val chave = System.getenv("CHAVE_ARQUIVO")?.let { file(it) }?.takeIf { it.exists() }
    val senha = System.getenv("CHAVE_SENHA")
    if (chave != null && senha != null) {
        signingConfigs {
            create("capivarada") {
                storeFile = chave
                storeType = "PKCS12"
                storePassword = senha
                // O nome da chave sai do próprio arquivo, seja qual for.
                keyAlias = KeyStore.getInstance("PKCS12").apply { chave.inputStream().use { load(it, senha.toCharArray()) } }.aliases().nextElement()
                keyPassword = senha
            }
        }
    }
    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("capivarada")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
}

kotlin {
    compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) }
}

dependencies {
    // A assinatura é cobrada pela Play Store.
    implementation("com.android.billingclient:billing:9.2.1")
    // Diz de qual convite veio quem instalou pela Play Store.
    implementation("com.android.installreferrer:installreferrer:2.2")
}
