"""Original glossary for the offline campus networking lesson."""

import random

topics = ["Réseau local", "Adressage", "Services", "Transport", "Performances"]
rows = """Switch|Relie des machines dans un même réseau Ethernet|Connects devices within an Ethernet network|يربط الأجهزة داخل شبكة إيثرنت واحدة
Routeur|Transmet des paquets entre réseaux IP|Forwards packets between IP networks|يمرر الحزم بين شبكات مختلفة
Point d’accès|Relie les appareils Wi-Fi au réseau local|Bridges wireless devices to the LAN|يربط الأجهزة اللاسلكية بالشبكة المحلية
Carte réseau|Fournit à un ordinateur une interface réseau|Provides a network interface to a computer|توفر للحاسوب واجهة للاتصال بالشبكة
MAC|Identifie une interface au niveau liaison|Identifies an interface at the link layer|يحدد الواجهة على مستوى ربط البيانات
IPv4|Utilise des adresses de 32 bits|Uses 32-bit addresses|يستخدم عناوين بطول ٣٢ بت
IPv6|Utilise des adresses de 128 bits|Uses 128-bit addresses|يستخدم عناوين بطول ١٢٨ بت
Masque IPv4|Sépare la partie réseau de la partie hôte|Separates network and host bits|يفصل جزء الشبكة عن جزء المضيف
DNS|Associe un nom de domaine à une adresse IP via un enregistrement A ou AAAA|Maps domain names to IP addresses via A or AAAA records|يربط اسم النطاق بعنوان الشبكة عبر سجل A أو AAAA
DHCP|Attribue automatiquement une configuration IP|Automatically assigns IP configuration|يمنح الجهاز إعدادات الشبكة تلقائيا
ARP|Recherche une adresse MAC locale à partir d’une IPv4|Resolves a local IPv4 address to a MAC address|يبحث عن العنوان الفيزيائي المحلي انطلاقا من عنوان IPv4
NTP|Synchronise les horloges des machines|Synchronizes computer clocks|يزامن ساعات الأجهزة
TCP|Fournit un flux fiable et ordonné|Provides a reliable ordered byte stream|ينقل البيانات بترتيب ويعيد إرسال المفقود
UDP|Envoie des datagrammes sans garantie de livraison|Sends datagrams without a delivery guarantee|يرسل البيانات دون ضمان وصولها
Port|Identifie un point de communication dans une machine|Identifies a communication endpoint on a host|يحدد نقطة اتصال داخل الجهاز
Socket|Représente une extrémité de communication pour un programme|Represents a program’s communication endpoint|يمثل طرف الاتصال الذي يتعامل معه البرنامج
Latence|Mesure le délai de transmission|Measures transmission delay|تقيس زمن انتقال البيانات
Débit|Mesure la quantité de données transférées par seconde|Measures data transferred per second|يقيس كمية البيانات المنقولة كل ثانية
Gigue|Mesure la variation du délai|Measures variation in delay|تقيس تفاوت زمن التأخير
Perte|Désigne les paquets qui n’arrivent pas à destination|Describes packets that fail to arrive|تصف الحزم التي لا تصل إلى وجهتها"""
terms = [r.split("|") for r in rows.splitlines()]
terms[14][1:] = [
    "Numéro de 0 à 65535 dans TCP ou UDP",
    "Number from 0 to 65535 in TCP or UDP",
    "رقم بين 0 و65535 في TCP أو UDP",
]
pages = [
    t + "\n" + "\n".join(f"{r[0]} — {r[1]}." for r in terms[i * 4 : i * 4 + 4])
    for i, t in enumerate(topics)
]


from catalog import catalog


def lesson(o, selected, code=None):
    terms = globals()["terms"]
    if code:
        _, introductions, examples, snippet, rows = catalog[code]
        terms = [r.split("|") for r in rows.splitlines()]
    l = ["FR", "EN", "AR"].index(o.lang) + 1
    ids = [i for i in range(len(terms)) if i // 4 + 1 in selected]
    intro = [
        "Un ordinateur rejoint le réseau du campus, reçoit une adresse et communique avec des services. La qualité dépend du débit et des délais.",
        "A computer joins the campus network, receives an address and accesses services. Throughput and delay affect quality.",
        "يتصل الحاسوب بشبكة الجامعة ويحصل على عنوان ثم يستخدم خدمات الشبكة. تتأثر الجودة بسرعة نقل البيانات وزمن التأخير.",
    ][l - 1]

    def item(i):
        r = terms[i]
        return dict(topic=r[0], body=r[l], original=r[1], page=i // 4 + 1)

    if o.kind == "cards":
        return [
            dict(
                question=terms[i][0] + " ?",
                answer=terms[i][l],
                topic=terms[i][0],
                page=i // 4 + 1,
            )
            for i in ids[: o.count]
        ]
    if o.kind == "tutor":
        matches = [i for i in ids if terms[i][0].casefold() in o.question.casefold()]
        missing = [
            "Exemple indisponible. Essaie DNS ou DHCP.",
            "No matching example. Try DNS or DHCP.",
            "لا يوجد مثال مطابق. جرّب DNS أو DHCP.",
        ][l - 1]
        if code:
            missing = ["Essaie un terme du cours", "Try a term from the course", "جرّب مصطلحا من الدرس"][l-1]
        return dict(
            answer=" · ".join(terms[i][0] + " — " + terms[i][l] for i in matches)
            or missing,
            pages=sorted({i // 4 + 1 for i in matches}),
            extra="",
            suggestions=[terms[i][0] + " ?" for i in ids if i not in matches][:2],
        )
    if o.kind == "quiz":
        if o.count > len(ids)*2:
            from fastapi import HTTPException
            raise HTTPException(422, "This short demo supports 5 or 10 questions.")
        random.shuffle(ids)
        ids.sort(key=lambda i: terms[i][0] not in o.focus)
        out = []
        for k in range(o.count):
            i = ids[k % len(ids)]
            reverse = (
                k // len(ids) + int(bool(o.focus)) + int(o.level == "Advanced")
            ) % 2
            choices = list(range(i // 4 * 4, i // 4 * 4 + 4))
            random.shuffle(choices)
            r = terms[i]
            out.append(
                dict(
                    question=(r[0] if reverse else r[l]) + " ?",
                    options=[terms[j][l if reverse else 0] for j in choices],
                    correct=choices.index(i),
                    explanation=r[0] + " — " + r[l],
                    topic=r[0],
                    page=i // 4 + 1,
                )
            )
        return out
    if o.kind == "explain":
        intro = [
            "Imagine une visite sur le site de la fac. Le PC rejoint le réseau, obtient une adresse puis cherche celle du site. Chaque terme ci-dessous décrit une étape ou un outil.",
            "Imagine visiting the university website. First your laptop joins the network. It gets its own address, then looks up the website address. Each term below describes a tool or a step.",
            "تخيّل أنك تريد فتح موقع الجامعة. أولًا تتصل بالشبكة، ثم يحصل جهازك على عنوان خاص به، وبعد ذلك يبحث عن عنوان الموقع. إليك دور كل عنصر.",
        ][l - 1]
    if code:
        intro = introductions[l-1]
    stride = {"Short": 4, "Medium": 2, "Detailed": 1}[o.length]
    return dict(
        summary=intro,
        points=[item(i) for i in ids[::stride]],
        example=(examples[l-1] + "\n" + snippet) if code else [
            "Sur le campus, DHCP configure le PC puis DNS trouve l’adresse du site.",
            "On campus, DHCP configures the laptop and DNS looks up the website address.",
            "في الجامعة يضبط DHCP إعدادات الجهاز ثم يجد DNS عنوان الموقع.",
        ][l - 1],
        remember=" • ".join(terms[i][0] + " — " + terms[i][l] for i in ids[::4]),
    )
