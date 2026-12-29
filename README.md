# חמש דקות (FiveMind)

ארבעה משחקי חשיבה לאנדרואיד 8 ומעלה: כתרים, קרן אור, קרח וסודוקו. עובד בלי אינטרנט ובלי פרסומות.

## בנייה ראשונה
1. יוצרים מאגר **פרטי** חדש ומעלים את תוכן התיקייה הזו.
2. אם התיקייה `.github` לא עלתה: Add file ← Create new file, כותבים בשם `.github/workflows/build.yml` ומדביקים את תוכן הקובץ. אותו דבר עם `.github/workflows/create-signing-key.yml`.
3. Settings ← Secrets and variables ← Actions ← New repository secret: שם `KEYSTORE_PASSWORD`, ערך סיסמה של 6 תווים לפחות.
4. המפתח `KEYSTORE_BASE64`:
   - **יש לך מפתח מאפליקציה קודמת?** מדביקים את אותו טקסט ואת הסיסמה שלו, ומדלגים לשלב 5.
   - **אין?** Actions ← Create signing key ← Run workflow. ב-Releases מופיעה טיוטה (Draft) עם הקובץ `KEYSTORE_BASE64.txt`. שומרים את תוכנו כסוד, שומרים עותק במקום פרטי ומוחקים את הטיוטה.
5. Actions ← Build APK ← Run workflow. ה-APK מופיע ב-Releases.

הבנייה שרצה לבד מיד אחרי ההעלאה נכשלת כל עוד אין מפתח. זה תקין.

## עדכון גרסה
מעלים את התיקייה `app` החדשה. הבנייה רצה לבד, ומתקינים את ה-APK מעל הקיים. ההתקדמות נשמרת.
