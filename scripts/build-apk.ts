import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

/**
 * Soil Mates Native Android APK Builder (Capacitor 8 + Gradle)
 *
 * Usage:
 *   npx tsx scripts/build-apk.ts          # Builds app-debug.apk
 *   npx tsx scripts/build-apk.ts --release # Builds release APK (requires keystore signing)
 */
function runStep(cmd: string, cwd: string = process.cwd()) {
  console.log(`\n> ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit' });
}

function main() {
  const isRelease = process.argv.includes('--release');
  const rootDir = process.cwd();
  const androidDir = path.join(rootDir, 'android');
  const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  const gradlewPath = path.join(androidDir, gradlew);

  if (!fs.existsSync(androidDir) || !fs.existsSync(gradlewPath)) {
    console.error('[build-apk] Error: android/ Gradle project not found in workspace.');
    process.exit(1);
  }

  console.log('===========================================================');
  console.log(` Soil Mates Android APK Build (${isRelease ? 'RELEASE' : 'DEBUG'})`);
  console.log('===========================================================');

  try {
    runStep('npm run build', rootDir);
    runStep('npx cap sync android', rootDir);
    runStep(`${gradlew} ${isRelease ? 'assembleRelease' : 'assembleDebug'}`, androidDir);
  } catch (err) {
    console.error('\n[build-apk] Android Gradle build could not complete.');
    console.error('Make sure you have:');
    console.error('  1. JDK 17+ installed (java -version)');
    console.error('  2. Android SDK installed with ANDROID_HOME or android/local.properties set');
    console.error('  3. Network access for first-time Gradle dependency resolution');
    process.exit(1);
  }

  const outputApk = isRelease
    ? path.join(androidDir, 'app/build/outputs/apk/release/app-release-unsigned.apk')
    : path.join(androidDir, 'app/build/outputs/apk/debug/app-debug.apk');

  if (fs.existsSync(outputApk)) {
    const sizeMb = (fs.statSync(outputApk).size / (1024 * 1024)).toFixed(2);
    console.log(`\n[build-apk] SUCCESS: Built APK (${sizeMb} MB) at ${outputApk}`);
  } else {
    console.log('\n[build-apk] Gradle finished. Check android/app/build/outputs/apk/ for output APKs.');
  }
}

main();
