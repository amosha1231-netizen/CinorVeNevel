# אפליקציות iOS ו-Google Play – מה נשאר לעשות

האפליקציה היא עטיפה נייטיבית (Capacitor) לדף השירה. אותו קוד `index.html` רץ באתר, באנדרואיד וב-iOS.
הפרויקטים מוכנים בתיקיות `android/` ו-`ios/`, וה-GitHub Actions בונים אותם.

## מה כבר מוכן
- שם החבילה (Bundle ID): `com.cinorvenevel.app`. אפשר לשנות לפני ההעלאה הראשונה בלבד, כי אחריה הוא קבוע.
- הרשאת מיקרופון בשתי הפלטפורמות, עם נוסח בעברית.
- **אנדרואיד:** שירות רקע (foreground service) עם התראה "המיקרופון פעיל", כדי שהשירה תמשיך כשיוצאים מהאפליקציה או נועלים מסך.
- **iOS:** מצב אודיו ברקע וסשן אודיו של נגן + מיקרופון.
- אייקונים ומסכי פתיחה לשתי הפלטפורמות (`npm run assets` יוצר אותם מחדש מ-`icons/icon-512.png`).
- דף מדיניות פרטיות: https://amosha1231-netizen.github.io/CinorVeNevel/privacy.html (שתי החנויות דורשות כתובת כזו).
- `.github/workflows/android.yml`: בונה APK לבדיקה בכל דחיפה, ו-AAB חתום להעלאה ל-Google Play כשיש סודות.
- `.github/workflows/ios.yml`: בונה על מחשב Mac של GitHub, ומעלה ל-TestFlight כשיש סודות.

## מה צריך ממך

### Google Play (25$ חד-פעמי)
1. פתח חשבון מפתח: https://play.google.com/console/signup (אימות זהות לוקח כמה ימים).
2. צור מפתח העלאה פעם אחת (במחשב עם Java, או בטלפון דרך Termux):
   `keytool -genkeypair -v -keystore upload.keystore -alias upload -keyalg RSA -keysize 2048 -validity 10000`
   **שמור את הקובץ והסיסמה במקום בטוח.** בלעדיהם אי אפשר לעדכן את האפליקציה.
3. בריפו: Settings → Secrets and variables → Actions, הוסף:
   `ANDROID_KEYSTORE_BASE64` (הפלט של `base64 -w0 upload.keystore`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`upload`), `ANDROID_KEY_PASSWORD`.
4. ב-Play Console צור אפליקציה חדשה והעלה את ה-AAB הראשון ידנית (מהארטיפקט `cinor-release-aab` של הריצה).
5. מלא את פרטי החנות: תיאור, צילומי מסך, כתובת מדיניות הפרטיות למעלה, שאלון "בטיחות נתונים" (מיקרופון, ללא שיתוף נתונים) ושאלון דירוג תוכן.
6. חשבון אישי חדש חייב לפני פרסום סגור לבדיקה: לפחות 12 בודקים למשך 14 ימים ברצף.

### App Store (99$ לשנה)
1. הצטרף ל-Apple Developer Program: https://developer.apple.com/programs/enroll/
2. ב-App Store Connect צור אפליקציה עם ה-Bundle ID `com.cinorvenevel.app`.
3. צור מפתח API: Users and Access → Integrations → App Store Connect API (הרשאת App Manager). שמור את קובץ ה-`.p8` (מורידים פעם אחת בלבד).
4. הוסף סודות בריפו: `APPSTORE_API_KEY_ID`, `APPSTORE_API_ISSUER_ID`, `APPSTORE_API_KEY_P8` (תוכן הקובץ), `APPLE_TEAM_ID`.
5. אחרי הדחיפה הבאה ל-`main` הבנייה תעלה ל-TestFlight. משם אפשר להתקין על האייפון ולשלוח לבדיקת אפל.
6. פרטי החנות: צילומי מסך, תיאור, כתובת הפרטיות, ותשובות לשאלון הפרטיות (מיקרופון, ללא מעקב).

אין צורך במחשב Mac: הבנייה רצה על Mac של GitHub. Mac נדרש רק אם רוצים לפתח או לבדוק בסימולטור מקומית (`npx cap open ios`).

## מגבלות שכדאי להכיר
- **התחברות עם Google (סנכרון):** גוגל חוסמת OAuth בתוך WebView, לכן הסנכרון עם Drive לא יעבוד בתוך האפליקציות. חיבור ישיר יצריך תוסף התחברות נייטיבי.
- **YouTube:** ההטמעה עלולה להציג שגיאה 153 כי האפליקציה נטענת ממקור `localhost`. לא נבדק על מכשיר; אם זה קורה, הפתרון הוא לטעון את האתר החי (`server.url`) או לנגן דרך חלון נפרד.
- **אפל:** אפליקציה שהיא רק עטיפה של אתר עלולה להידחות (סעיף 4.2). יתרון שלנו: מיקרופון, ניגון ברקע ופעולה בלי רשת, אבל אין ערובה.
- לא נבדק על מכשיר אמיתי ולא על סימולטור. שירות הרקע באנדרואיד וסשן האודיו ב-iOS נכתבו לפי התיעוד.

## פיתוח
```
npm install
npm run sync          # מעתיק את הדף ל-www/ ומעדכן את שני הפרויקטים
npx cap open android  # Android Studio
npx cap open ios      # Xcode (Mac)
```
אחרי שינוי ב-`index.html` מריצים `npm run sync` לפני בנייה.

## הגשה לאפל: הערות לבודק (App Review) ודחייה 4.2
בשדה "Notes" של ההגשה כדאי לכתוב (באנגלית), כדי להראות שזו לא סתם עטיפה של אתר:
> Vocal practice tool for singers and musicians. Uses the microphone natively for real-time pitch detection (needle and note display), live headphone monitoring with reverb, recording and playback, a guitar tuner, chord analysis of imported songs, and note transcription from piano playing. Audio continues in the background (UIBackgroundModes: audio). Imported songs and recordings are stored on-device and the app works offline. To test: tap "Start", allow the microphone, and sing or hum; use headphones to avoid feedback.

טיפים: צילומי מסך מהמסך הראשי, הטיונר והאקורדים. אם אפל דוחה בסעיף 4.2, עונים בתשובה לדחייה שהאפליקציה משתמשת בחומרה (מיקרופון), באודיו ברקע ובעיבוד אות בזמן אמת, ושולחים שוב.
