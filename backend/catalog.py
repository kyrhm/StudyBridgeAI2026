"""Original, offline mini lessons. Each block of four terms forms a source page."""
catalog = {
    "python": ("Introduction to Python", [
        "Une boucle applique la même opération à plusieurs valeurs. Une condition sélectionne celles à conserver.",
        "A loop visits values one by one. A condition decides which ones contribute to the result.",
        "تخيّل أنك تراجع الدرجات واحدة تلو الأخرى. تمر الحلقة على كل درجة ويحدد الشرط ما إذا كانت تُحسب."
    ], ["Compter les notes positives", "Count positive scores", "عدّ الدرجات الموجبة"], """total = 0
for score in [2, -1, 4]:
    if score > 0:
        total += 1
# total = 2""", """list|collection ordonnée et modifiable|ordered, mutable collection|مجموعة مرتبة قابلة للتعديل
int|nombre entier|whole number|عدد صحيح
bool|valeur vraie ou fausse|true or false value|قيمة صحيحة أو خاطئة
str|suite de caractères|sequence of characters|سلسلة من المحارف
for|parcourt les éléments|visits elements in order of iteration|يمر على العناصر بالتتابع
if|exécute un bloc si le test réussit|runs a block when its test passes|ينفذ كتلة عند تحقق الشرط
>|teste si la valeur de gauche est plus grande|tests whether the left value is larger|يتحقق أن القيمة اليسرى أكبر
+=|ajoute puis réaffecte le résultat|adds and assigns the result back|يجمع ويعيد إسناد النتيجة"""),
    "cloud": ("Cloud Computing", [
        "Sépare le calcul du stockage pour augmenter la capacité sans recopier les fichiers.",
        "Separate compute from storage so more workers can process the same collection of files.",
        "افصل معالجة الملفات عن تخزينها. يمكنك إضافة عمّال لمعالجة صور أكثر دون نسخ المكتبة لكل عامل."
    ], ["Une photo arrive dans le stockage objet. Une fonction crée sa miniature.",
        "A photo lands in object storage. A function creates its thumbnail.",
        "تصل صورة إلى مخزن الكائنات فتُنشئ دالة نسخة مصغرة منها."], "", """VM|ordinateur virtuel avec son propre système|virtual computer with its own OS|حاسوب افتراضي بنظام مستقل
Container|processus isolé partageant le noyau hôte|isolated process sharing the host kernel|عملية معزولة تشارك نواة المضيف
Function|code déclenché par un événement|code triggered by an event|تعليمات يشغلها حدث
Object storage|stockage de fichiers par clé|stores objects by key|تخزين الكائنات باستخدام مفتاح
Autoscaling|ajuste la capacité selon la demande|adjusts capacity to demand|يضبط السعة حسب الطلب
Load balancer|répartit les requêtes|distributes incoming requests|يوزع الطلبات الواردة
Region|zone géographique de déploiement|geographical deployment area|منطقة جغرافية للنشر
Replica|copie de données maintenue sur un autre support|maintained copy of data on another device|نسخة بيانات محدثة على جهاز آخر"""),
    "sql": ("Database Fundamentals", [
        "Relie les tables par des clés pour retrouver les cours de chaque étudiant sans répéter son nom.",
        "Link tables with keys to find a student's courses without repeating their name.",
        "اربط جدول التسجيل بجدول الطلاب باستخدام رقم الطالب. هكذا يمكنك عرض المقررات دون تكرار الاسم."
    ], ["Cours de l’étudiant 7", "Courses for student 7", "مقررات الطالب ٧"], "SELECT course FROM enrollment WHERE student_id = 7;", """Table|ensemble de lignes et colonnes|collection of rows and columns|مجموعة من الصفوف والأعمدة
Row|un enregistrement|one record|سجل واحد
Primary key|identifiant unique non nul|unique non-null identifier|معرف فريد لا يقبل قيمة فارغة
Foreign key|référence une clé de la table cible|references a key in the target table|يشير إلى مفتاح في الجدول الهدف
SELECT|précise les expressions à afficher|specifies expressions to return|يحدد القيم المطلوب عرضها
WHERE|filtre les lignes par condition|filters rows by a condition|يرشح الصفوف وفق شرط
JOIN|combine des lignes de deux sources|combines rows from two sources|يجمع صفوفا من مصدرين
GROUP BY|regroupe les lignes par valeur|groups rows by value|يجمع الصفوف حسب القيمة""")
}


def content(code):
    title, intro, examples, snippet, rows = catalog[code]
    terms = [r.split("|") for r in rows.splitlines()]
    pages = [intro[0] + "\n" + "\n".join(f"{t} — {fr}" for t, fr, _, _ in terms[i:i+4])
             + "\n" + examples[0] + "\n" + snippet for i in range(0, len(terms), 4)]
    return dict(title=title, pages=pages, demo=True, course=code)

