import { useState } from "react";
import { useLocation, useSearch } from "wouter";

import { langOptions, flagUrl } from "@/lib/langOptions";

const content: Record<string, {
  title: string;
  lastUpdated: string;
  sections: { heading: string; text: string }[];
}> = {
  sr: {
    title: "OPŠTI USLOVI ČLANSTVA",
    lastUpdated: "Poslednje ažuriranje: 1. januar 2026.",
    sections: [
      {
        heading: "1. Preambula",
        text: `Auto Moto Klub Balkan (u daljem tekstu: „Klub") pruža usluge pomoći na putu, asistencije i prateće pogodnosti za fizička lica koja postanu registrovani članovi. Ovi opšti uslovi regulišu prava i obaveze između Kluba i svakog člana i primenjuju se na sve pakete članstva.\n\nSedište Kluba: Beograd, Republika Srbija. Matični broj i PIB dostupni su na zahtev.`,
      },
      {
        heading: "2. Paketi članstva i cene",
        text: `Klub nudi tri paketa zaštite:\n\n• MOTO – 4.200 RSD / godišnje\n  Pokriće: Srbija + Evropa · Šlep do 50 km · Popravka na licu mesta · Smeštaj 1 noć\n\n• AUTO – 9.000 RSD / godišnje\n  Pokriće: Srbija + Evropa · Šlep do 200 km · Popravka na licu mesta · Zamensko vozilo (2 dana) · Smeštaj 2 noći\n\n• PREMIUM – 14.000 RSD / godišnje\n  Pokriće: Srbija + Evropa + ceo Balkan · Neograničen šlep · Zamensko vozilo (5 dana) · Smeštaj 5 noći · Povratak vozila kući\n\nCene su iskazane u dinarima (RSD) sa PDV-om. Klub zadržava pravo izmene cena uz prethodno obaveštenje od 30 dana.`,
      },
      {
        heading: "3. Usluge pomoći na putu",
        text: `Klub organizuje i koordinira sledeće usluge putem mreže ovlašćenih servisnih partnera:\n\n3.1 Šlep služba – vozilo se prevozi do najbližeg ovlašćenog servisa ili do adrese koju odredi član, u okviru kilometražnih limita definisanih paketom.\n\n3.2 Popravka na licu mesta – tehničar dolazi na lokaciju i pokušava otkloniti kvar direktno (zamena točka, punjenje baterije, gorivo, otključavanje vozila).\n\n3.3 Zamensko vozilo – obezbeđuje se alternativno vozilo kategorije B u slučaju da popravka traje duže od 24 sata (dostupno za pakete AUTO i PREMIUM).\n\n3.4 Smeštaj – Klub snosi troškove noćenja u hotelu/motelu (do iznosa ugovorenog sa partnerom) ako vozilo nije moguće popraviti isti dan.\n\n3.5 Povratak vozila kući – za PREMIUM paket, po završetku popravke, Klub organizuje transport vozila do adrese člana u Srbiji.\n\nUsluge se aktiviraju isključivo pozivom na SOS broj Kluba ili kroz mobilnu aplikaciju.`,
      },
      {
        heading: "4. Ograničenja i isključenja",
        text: `Sledeće situacije nisu pokrivene uslugama Kluba:\n\n• Kvarovi uzrokovani zloupotrebom, nepažnjom ili vožnjom pod uticajem alkohola/droga\n• Saobraćajne nesreće gde je angažovana policija ili osiguravajuće društvo\n• Vozila kojima nisu registrovana ili su tehnički neispravna pre učlanjenja\n• Trkačke i sportske priredbe\n• Kvarovi koji nastanu unutar prvih 48 sati od registracije (karenski period)\n• Komercijalana vozila sa nosivošću iznad 3,5 t`,
      },
      {
        heading: "5. Trajanje i otkaz članstva",
        text: `5.1 Članstvo se zaključuje na period od 12 meseci od datuma registracije i automatski se produžava ukoliko član ne pošalje pisani otkaz najkasnije 30 dana pre isteka.\n\n5.2 Član može otkazati članstvo u roku od 14 dana od registracije (pravo na odustanak) bez naknade, pod uslovom da nije koristio usluge Kluba.\n\n5.3 Klub može otkazati članstvo bez naknade štete u slučaju zloupotrebe usluga, davanja netačnih podataka ili nepoštovanja ovih uslova.`,
      },
      {
        heading: "6. GRAWE partnerstvo i popusti",
        text: `Membership Kluba daje pravo na ekskluzivni popust od 10–15% na sve GRAWE osiguravajuće proizvode u Srbiji (auto-kasko, putno i životno osiguranje). Popust se aktivira prezentacijom važeće članske kartice ili QR koda u poslovnicama GRAWE Srbija.\n\nKlub ne odgovara za izmene ili povlačenje popusta od strane GRAWE, ali se obavezuje da blagovremeno obavesti članove o eventualnim promenama.`,
      },
      {
        heading: "7. Ostali partnerski popusti",
        text: `Membership Kluba podrazumeva pravo na popuste kod sledećih partnera:\n• Planeta Guma – 10% na gume, felne i montažu\n• AE Mitrovic chiptuning – 10% na chiptuning usluge\n• Viljuškari Adamovic – 10% na iznajmljivanje viljuškara\n• CarVertical – 10% na izveštaje istorije vozila\n\nKlub ne garantuje raspoloživost svih popusta u svakom trenutku i ne odgovara za kvalitet usluga partnera.`,
      },
      {
        heading: "8. Plaćanje",
        text: `Godišnja članarina dospeva unapred na dan registracije. Plaćanje se vrši putem:\n• Bankarske kartice (Visa, Mastercard)\n• Uplatom na račun Kluba\n• Gotovinom u sedištu Kluba\n\nNeplaćena članarina rezultira obustavljanjem usluga bez prethodnog obaveštenja nakon 7 dana kašnjenja.`,
      },
      {
        heading: "9. Zaštita podataka",
        text: `Klub obrađuje lične podatke (ime, prezime, e-mail, registarska oznaka) isključivo u svrhu pružanja ugovorenih usluga, u skladu sa Zakonom o zaštiti podataka o ličnosti RS i GDPR uredbom. Podaci se ne ustupaju trećim licima osim servisnim partnerima angažovanim za realizaciju konkretne usluge.\n\nMember može u svakom trenutku zahtevati uvid, ispravku ili brisanje svojih podataka putem e-maila Kluba.`,
      },
      {
        heading: "10. Odgovornost i nadležnost",
        text: `Klub ne odgovara za posrednu štetu, izgubljenu dobit ili troškove nastale kašnjenjem servisnog partnera usled više sile (vremenske nepogode, saobraćajne nesreće trećih lica, štrajkovi).\n\nNa sve sporove koji proisteknu iz ovog ugovora primenjuje se pravo Republike Srbije. Nadležan je sud u Beogradu.`,
      },
    ],
  },

  de: {
    title: "ALLGEMEINE MITGLIEDSCHAFTSBEDINGUNGEN",
    lastUpdated: "Stand: 1. Januar 2026",
    sections: [
      {
        heading: "1. Präambel",
        text: `Auto Moto Klub Balkan (nachfolgend „Klub") erbringt Pannenhilfe, Pannendienst-Leistungen und Partnervorteile für registrierte Mitglieder. Diese Allgemeinen Geschäftsbedingungen regeln die Rechte und Pflichten zwischen dem Klub und jedem Mitglied und gelten für alle Mitgliedschaftspakete.\n\nSitz des Klubs: Belgrad, Republik Serbien. Handelsregisternummer und Steuernummer auf Anfrage erhältlich.`,
      },
      {
        heading: "2. Mitgliedschaftspakete und Preise",
        text: `Der Klub bietet drei Schutzstufen an:\n\n• MOTO – 4.200 RSD / Jahr\n  Abdeckung: Serbien + Europa · Abschleppen bis 50 km · Reparatur vor Ort · Unterkunft 1 Nacht\n\n• AUTO – 9.000 RSD / Jahr\n  Abdeckung: Serbien + Europa · Abschleppen bis 200 km · Reparatur vor Ort · Ersatzfahrzeug (2 Tage) · Unterkunft 2 Nächte\n\n• PREMIUM – 14.000 RSD / Jahr\n  Abdeckung: Serbien + Europa + gesamter Balkan · Unbegrenztes Abschleppen · Ersatzfahrzeug (5 Tage) · Unterkunft 5 Nächte · Rücktransport des Fahrzeugs\n\nAlle Preise in Serbischen Dinar (RSD) inkl. MwSt. Der Klub behält sich das Recht vor, Preise mit einer Ankündigungsfrist von 30 Tagen zu ändern.`,
      },
      {
        heading: "3. Pannenhilfeleistungen",
        text: `Der Klub koordiniert folgende Leistungen über sein Netzwerk autorisierter Servicepartner:\n\n3.1 Abschleppservice – Das Fahrzeug wird zur nächsten autorisierten Werkstatt oder zu einer vom Mitglied angegebenen Adresse transportiert, innerhalb der paketbezogenen Kilometergrenzen.\n\n3.2 Reparatur vor Ort – Ein Techniker fährt zum Pannensort und versucht das Fahrzeug direkt zu reparieren (Reifenwechsel, Starthilfe, Kraftstoff, Schlüsseldienst).\n\n3.3 Ersatzfahrzeug – Ein Fahrzeug der Klasse B wird bereitgestellt, wenn die Reparatur länger als 24 Stunden dauert (verfügbar für AUTO und PREMIUM).\n\n3.4 Unterkunft – Der Klub trägt die Hotelkosten (bis zum vereinbarten Partnertarif), wenn das Fahrzeug nicht am gleichen Tag repariert werden kann.\n\n3.5 Fahrzeugrücktransport – Im PREMIUM-Paket organisiert der Klub nach Abschluss der Reparatur den Transport des Fahrzeugs zur Heimatadresse des Mitglieds in Serbien.\n\nLeistungen werden ausschließlich über die SOS-Rufnummer des Klubs oder die Mobile App aktiviert.`,
      },
      {
        heading: "4. Ausschlüsse und Einschränkungen",
        text: `Folgende Situationen sind nicht von den Klubleistungen abgedeckt:\n\n• Schäden durch Missbrauch, Fahrlässigkeit oder Fahren unter Alkohol-/Drogeneinfluss\n• Verkehrsunfälle mit Polizeibeteiligung oder Versicherungsfall\n• Nicht zugelassene oder vor dem Beitritt technisch mangelhafte Fahrzeuge\n• Renn- und Sportveranstaltungen\n• Schäden innerhalb der ersten 48 Stunden nach Registrierung (Wartezeit)\n• Nutzfahrzeuge mit mehr als 3,5 t zulässigem Gesamtgewicht`,
      },
      {
        heading: "5. Laufzeit und Kündigung",
        text: `5.1 Die Mitgliedschaft wird für 12 Monate ab Registrierungsdatum abgeschlossen und verlängert sich automatisch, sofern das Mitglied nicht mindestens 30 Tage vor Ablauf schriftlich kündigt.\n\n5.2 Das Mitglied kann innerhalb von 14 Tagen nach Registrierung ohne Angabe von Gründen zurücktreten (Widerrufsrecht), sofern noch keine Leistungen des Klubs in Anspruch genommen wurden.\n\n5.3 Der Klub kann die Mitgliedschaft bei Leistungsmissbrauch, falschen Angaben oder Verstoß gegen diese Bedingungen fristlos kündigen.`,
      },
      {
        heading: "6. GRAWE Partnerschaft und Rabatte",
        text: `Die Klubmitgliedschaft gewährt einen exklusiven Rabatt von 10–15 % auf alle GRAWE Versicherungsprodukte in Serbien (Kfz-Vollkasko, Reise- und Lebensversicherung). Der Rabatt wird durch Vorlage der gültigen Mitgliedskarte oder des QR-Codes in GRAWE Serbien Filialen aktiviert.\n\nDer Klub übernimmt keine Verantwortung für Änderungen oder den Entzug von Rabatten durch GRAWE, verpflichtet sich jedoch, Mitglieder rechtzeitig über etwaige Änderungen zu informieren.`,
      },
      {
        heading: "7. Weitere Partnerrabatte",
        text: `Die Mitgliedschaft beinhaltet Rabatte bei folgenden Partnern:\n• Planeta Guma – 10 % auf Reifen, Felgen und Montage\n• AE Mitrovic Chiptuning – 10 % auf Chiptuning-Leistungen\n• Viljuškari Adamovic – 10 % auf Staplervermietung\n• CarVertical – 10 % auf Fahrzeughistorie-Berichte\n\nDer Klub übernimmt keine Garantie für die ständige Verfügbarkeit aller Rabatte und haftet nicht für die Qualität der Partnerleistungen.`,
      },
      {
        heading: "8. Zahlung",
        text: `Der Jahresbeitrag ist am Tag der Registrierung im Voraus fällig. Zahlungsmöglichkeiten:\n• Bankkarte (Visa, Mastercard)\n• Banküberweisung auf das Konto des Klubs\n• Barzahlung am Klubsitz\n\nBei Zahlungsverzug von mehr als 7 Tagen werden die Leistungen ohne vorherige Ankündigung ausgesetzt.`,
      },
      {
        heading: "9. Datenschutz",
        text: `Der Klub verarbeitet personenbezogene Daten (Name, E-Mail, Kennzeichen) ausschließlich zur Erbringung der vereinbarten Leistungen, in Übereinstimmung mit dem serbischen Datenschutzgesetz und der DSGVO.\n\nDaten werden nur an Servicepartner weitergegeben, die für die Durchführung einer konkreten Leistung beauftragt sind. Das Mitglied kann jederzeit Auskunft, Berichtigung oder Löschung seiner Daten per E-Mail beim Klub beantragen.`,
      },
      {
        heading: "10. Haftung und Gerichtsstand",
        text: `Der Klub haftet nicht für mittelbare Schäden, entgangenen Gewinn oder Kosten, die durch Verzögerungen des Servicepartners infolge höherer Gewalt entstehen (Unwetter, Unfälle Dritter, Streiks).\n\nEs gilt das Recht der Republik Serbien. Gerichtsstand für alle Streitigkeiten aus diesem Vertrag ist Belgrad.`,
      },
    ],
  },

  en: {
    title: "GENERAL MEMBERSHIP TERMS AND CONDITIONS",
    lastUpdated: "Last updated: 1 January 2026",
    sections: [
      {
        heading: "1. Preamble",
        text: `Auto Moto Klub Balkan (hereinafter "the Club") provides roadside assistance, breakdown services and partner benefits to registered members. These Terms and Conditions govern the rights and obligations between the Club and each member and apply to all membership packages.\n\nRegistered office: Belgrade, Republic of Serbia. Company registration number and tax number available on request.`,
      },
      {
        heading: "2. Membership Packages and Prices",
        text: `The Club offers three levels of protection:\n\n• MOTO – 4,200 RSD / year\n  Coverage: Serbia + Europe · Towing up to 50 km · On-site repair · Accommodation 1 night\n\n• AUTO – 9,000 RSD / year\n  Coverage: Serbia + Europe · Towing up to 200 km · On-site repair · Replacement vehicle (2 days) · Accommodation 2 nights\n\n• PREMIUM – 14,000 RSD / year\n  Coverage: Serbia + Europe + entire Balkans · Unlimited towing · Replacement vehicle (5 days) · Accommodation 5 nights · Vehicle return home\n\nAll prices in Serbian Dinar (RSD) including VAT. The Club reserves the right to change prices with 30 days' prior notice.`,
      },
      {
        heading: "3. Roadside Assistance Services",
        text: `The Club coordinates the following services through its network of authorised service partners:\n\n3.1 Towing service – The vehicle is transported to the nearest authorised workshop or to an address specified by the member, within the kilometre limits defined by the package.\n\n3.2 On-site repair – A technician travels to the breakdown location and attempts to repair the vehicle on the spot (tyre change, jump start, fuel delivery, lockout service).\n\n3.3 Replacement vehicle – A Category B vehicle is provided if the repair takes longer than 24 hours (available for AUTO and PREMIUM).\n\n3.4 Accommodation – The Club covers hotel/motel costs (up to the agreed partner rate) if the vehicle cannot be repaired the same day.\n\n3.5 Vehicle return home – For the PREMIUM package, once repaired, the Club organises transport of the vehicle to the member's home address in Serbia.\n\nServices are activated exclusively via the Club's SOS number or mobile app.`,
      },
      {
        heading: "4. Exclusions and Limitations",
        text: `The following situations are not covered:\n\n• Damage caused by misuse, negligence or driving under the influence of alcohol/drugs\n• Traffic accidents involving police or insurance claims\n• Unregistered vehicles or those with pre-existing technical defects at the time of joining\n• Racing and motorsport events\n• Breakdowns occurring within the first 48 hours of registration (waiting period)\n• Commercial vehicles over 3.5 t gross weight`,
      },
      {
        heading: "5. Duration and Cancellation",
        text: `5.1 Membership is concluded for 12 months from the registration date and renews automatically unless the member sends written notice of cancellation at least 30 days before expiry.\n\n5.2 The member may withdraw within 14 days of registration without giving reasons (right of withdrawal), provided no Club services have been used.\n\n5.3 The Club may terminate membership without compensation in cases of service abuse, false information or breach of these terms.`,
      },
      {
        heading: "6. GRAWE Partnership and Discounts",
        text: `Club membership entitles the holder to an exclusive 10–15% discount on all GRAWE insurance products in Serbia (comprehensive car, travel and life insurance). The discount is activated by presenting a valid membership card or QR code at GRAWE Serbia branches.\n\nThe Club is not responsible for changes or withdrawal of discounts by GRAWE but commits to notifying members of any changes in due time.`,
      },
      {
        heading: "7. Other Partner Discounts",
        text: `Membership includes discounts with the following partners:\n• Planeta Guma – 10% on tyres, alloy wheels and fitting\n• AE Mitrovic Chiptuning – 10% on chiptuning services\n• Viljuškari Adamovic – 10% on forklift rental\n• CarVertical – 10% on vehicle history reports\n\nThe Club does not guarantee the availability of all discounts at all times and is not liable for the quality of partner services.`,
      },
      {
        heading: "8. Payment",
        text: `The annual membership fee is due in advance on the date of registration. Payment methods:\n• Bank card (Visa, Mastercard)\n• Bank transfer to the Club's account\n• Cash at the Club's registered office\n\nNon-payment for more than 7 days will result in suspension of services without prior notice.`,
      },
      {
        heading: "9. Data Protection",
        text: `The Club processes personal data (name, email, licence plate) solely for the purpose of providing the agreed services, in compliance with the Serbian Personal Data Protection Act and the GDPR.\n\nData is shared only with service partners engaged to carry out a specific service. Members may request access, correction or deletion of their data at any time by emailing the Club.`,
      },
      {
        heading: "10. Liability and Jurisdiction",
        text: `The Club is not liable for indirect damages, loss of profit or costs caused by delays of service partners due to force majeure (severe weather, third-party accidents, strikes).\n\nThese Terms are governed by the law of the Republic of Serbia. The competent court for all disputes arising from this agreement is in Belgrade.`,
      },
    ],
  },

  fr: {
    title: "CONDITIONS GÉNÉRALES D'ADHÉSION",
    lastUpdated: "Dernière mise à jour : 1er janvier 2026",
    sections: [
      {
        heading: "1. Préambule",
        text: `Auto Moto Klub Balkan (ci-après « le Club ») fournit des services d'assistance routière, de dépannage et des avantages partenaires aux membres enregistrés. Les présentes conditions générales régissent les droits et obligations entre le Club et chaque membre et s'appliquent à tous les packages d'adhésion.\n\nSiège social : Belgrade, République de Serbie. Numéro d'immatriculation et numéro fiscal disponibles sur demande.`,
      },
      {
        heading: "2. Packages d'adhésion et tarifs",
        text: `Le Club propose trois niveaux de protection :\n\n• MOTO – 4 200 RSD / an\n  Couverture : Serbie + Europe · Remorquage jusqu'à 50 km · Réparation sur place · Hébergement 1 nuit\n\n• AUTO – 9 000 RSD / an\n  Couverture : Serbie + Europe · Remorquage jusqu'à 200 km · Réparation sur place · Véhicule de remplacement (2 jours) · Hébergement 2 nuits\n\n• PREMIUM – 14 000 RSD / an\n  Couverture : Serbie + Europe + Balkans entiers · Remorquage illimité · Véhicule de remplacement (5 jours) · Hébergement 5 nuits · Retour du véhicule au domicile\n\nTous les prix sont exprimés en dinars serbes (RSD) TTC. Le Club se réserve le droit de modifier les tarifs avec un préavis de 30 jours.`,
      },
      {
        heading: "3. Services d'assistance routière",
        text: `Le Club coordonne les services suivants via son réseau de partenaires agréés :\n\n3.1 Service de remorquage – Le véhicule est transporté au garage agréé le plus proche ou à l'adresse indiquée par le membre, dans les limites kilométriques définies par le package.\n\n3.2 Réparation sur place – Un technicien se déplace sur les lieux et tente de réparer le véhicule directement (changement de pneu, démarrage, carburant, ouverture de porte).\n\n3.3 Véhicule de remplacement – Un véhicule de catégorie B est mis à disposition si la réparation dure plus de 24 heures (disponible pour AUTO et PREMIUM).\n\n3.4 Hébergement – Le Club prend en charge les frais d'hôtel (jusqu'au tarif partenaire convenu) si le véhicule ne peut pas être réparé le même jour.\n\n3.5 Retour du véhicule – Pour le package PREMIUM, une fois réparé, le Club organise le transport du véhicule à l'adresse du membre en Serbie.\n\nLes services sont activés exclusivement via le numéro SOS du Club ou l'application mobile.`,
      },
      {
        heading: "4. Exclusions et limitations",
        text: `Les situations suivantes ne sont pas couvertes :\n\n• Dommages causés par un usage abusif, une négligence ou la conduite sous l'influence de l'alcool/drogues\n• Accidents de la route impliquant la police ou une déclaration d'assurance\n• Véhicules non immatriculés ou présentant des défauts techniques avant l'adhésion\n• Compétitions et événements sportifs\n• Pannes survenant dans les 48 premières heures après l'inscription (délai de carence)\n• Véhicules utilitaires de plus de 3,5 t de poids total autorisé`,
      },
      {
        heading: "5. Durée et résiliation",
        text: `5.1 L'adhésion est conclue pour 12 mois à compter de la date d'inscription et se renouvelle automatiquement sauf résiliation écrite adressée au Club au moins 30 jours avant l'échéance.\n\n5.2 Le membre peut se rétracter dans les 14 jours suivant l'inscription sans motif (droit de rétractation), à condition de n'avoir utilisé aucun service du Club.\n\n5.3 Le Club peut résilier l'adhésion sans indemnité en cas d'abus, de fausse déclaration ou de violation des présentes conditions.`,
      },
      {
        heading: "6. Partenariat GRAWE et remises",
        text: `L'adhésion au Club donne droit à une remise exclusive de 10 à 15 % sur tous les produits d'assurance GRAWE en Serbie (assurance auto tous risques, voyage et vie). La remise est activée sur présentation d'une carte membre valide ou d'un QR code dans les agences GRAWE Serbie.\n\nLe Club n'est pas responsable des modifications ou de la suppression des remises par GRAWE, mais s'engage à informer les membres en temps utile de tout changement.`,
      },
      {
        heading: "7. Autres remises partenaires",
        text: `L'adhésion comprend des remises chez les partenaires suivants :\n• Planeta Guma – 10 % sur pneus, jantes et montage\n• AE Mitrovic Chiptuning – 10 % sur les prestations de reprogrammation\n• Viljuškari Adamovic – 10 % sur la location de chariots élévateurs\n• CarVertical – 10 % sur les rapports d'historique de véhicule\n\nLe Club ne garantit pas la disponibilité permanente de toutes les remises et n'est pas responsable de la qualité des services partenaires.`,
      },
      {
        heading: "8. Paiement",
        text: `La cotisation annuelle est due à l'avance à la date d'inscription. Modes de paiement :\n• Carte bancaire (Visa, Mastercard)\n• Virement bancaire sur le compte du Club\n• Paiement en espèces au siège du Club\n\nTout retard de paiement supérieur à 7 jours entraîne la suspension des services sans préavis.`,
      },
      {
        heading: "9. Protection des données",
        text: `Le Club traite les données personnelles (nom, e-mail, plaque d'immatriculation) exclusivement aux fins de fourniture des services convenus, conformément à la loi serbe sur la protection des données personnelles et au RGPD.\n\nLes données ne sont partagées qu'avec les partenaires de service chargés d'exécuter une prestation spécifique. Le membre peut à tout moment demander l'accès, la rectification ou la suppression de ses données par e-mail auprès du Club.`,
      },
      {
        heading: "10. Responsabilité et juridiction",
        text: `Le Club n'est pas responsable des dommages indirects, du manque à gagner ou des frais occasionnés par des retards du partenaire de service dus à un cas de force majeure (intempéries, accidents de tiers, grèves).\n\nLes présentes conditions sont soumises au droit de la République de Serbie. Le tribunal compétent pour tout litige découlant du présent contrat est celui de Belgrade.`,
      },
    ],
  },

  ru: {
    title: "ОБЩИЕ УСЛОВИЯ ЧЛЕНСТВА",
    lastUpdated: "Последнее обновление: 1 января 2026 г.",
    sections: [
      {
        heading: "1. Преамбула",
        text: `Auto Moto Klub Balkan (далее — «Клуб») предоставляет услуги дорожной помощи, технической поддержки и партнёрских льгот зарегистрированным членам. Настоящие Общие условия регулируют права и обязанности между Клубом и каждым членом и распространяются на все пакеты членства.\n\nЮридический адрес: Белград, Республика Сербия. Регистрационный и налоговый номера предоставляются по запросу.`,
      },
      {
        heading: "2. Пакеты членства и цены",
        text: `Клуб предлагает три уровня защиты:\n\n• MOTO — 4 200 RSD / год\n  Зона: Сербия + Европа · Буксировка до 50 км · Ремонт на месте · Проживание 1 ночь\n\n• AUTO — 9 000 RSD / год\n  Зона: Сербия + Европа · Буксировка до 200 км · Ремонт на месте · Замена авто (2 дня) · Проживание 2 ночи\n\n• PREMIUM — 14 000 RSD / год\n  Зона: Сербия + Европа + весь Балканский регион · Неограниченная буксировка · Замена авто (5 дней) · Проживание 5 ночей · Доставка авто домой\n\nВсе цены указаны в сербских динарах (RSD) с учётом НДС. Клуб оставляет за собой право изменять цены с уведомлением за 30 дней.`,
      },
      {
        heading: "3. Услуги дорожной помощи",
        text: `Клуб координирует следующие услуги через сеть авторизованных сервисных партнёров:\n\n3.1 Эвакуация — автомобиль доставляется в ближайшую авторизованную мастерскую или по адресу, указанному членом, в пределах километражного лимита пакета.\n\n3.2 Ремонт на месте — техник выезжает на место поломки и пытается устранить неисправность на spot (замена колеса, зарядка аккумулятора, подвоз топлива, вскрытие автомобиля).\n\n3.3 Замена автомобиля — предоставляется автомобиль категории B, если ремонт занимает более 24 часов (доступно для AUTO и PREMIUM).\n\n3.4 Проживание — Клуб оплачивает расходы на гостиницу (в пределах согласованного партнёрского тарифа), если ремонт невозможно завершить в тот же день.\n\n3.5 Доставка автомобиля домой — для пакета PREMIUM Клуб организует транспортировку отремонтированного автомобиля на домашний адрес члена в Сербии.\n\nУслуги активируются исключительно через SOS-номер Клуба или мобильное приложение.`,
      },
      {
        heading: "4. Исключения и ограничения",
        text: `Следующие случаи не покрываются услугами Клуба:\n\n• Ущерб, причинённый злоупотреблением, халатностью или управлением ТС в нетрезвом состоянии\n• ДТП с участием полиции или страховых требований\n• Незарегистрированные ТС или ТС с дефектами до вступления в Клуб\n• Гоночные и спортивные соревнования\n• Поломки в первые 48 часов после регистрации (период ожидания)\n• Коммерческие ТС полной массой свыше 3,5 т`,
      },
      {
        heading: "5. Срок действия и расторжение",
        text: `5.1 Членство заключается на 12 месяцев с даты регистрации и продлевается автоматически, если член не направит письменное уведомление об отказе не менее чем за 30 дней до истечения срока.\n\n5.2 Член вправе отказаться от членства в течение 14 дней с момента регистрации без объяснения причин (право отказа), при условии, что услуги Клуба не использовались.\n\n5.3 Клуб вправе расторгнуть членство без компенсации в случае злоупотребления услугами, предоставления ложных сведений или нарушения настоящих условий.`,
      },
      {
        heading: "6. Партнёрство с GRAWE и скидки",
        text: `Членство в Клубе даёт право на эксклюзивную скидку 10–15% на все страховые продукты GRAWE в Сербии (КАСКО, туристическое и страхование жизни). Скидка активируется при предъявлении действующей членской карты или QR-кода в отделениях GRAWE Сербия.\n\nКлуб не несёт ответственности за изменение или отмену скидок со стороны GRAWE, однако обязуется своевременно уведомлять членов о возможных изменениях.`,
      },
      {
        heading: "7. Прочие партнёрские скидки",
        text: `Членство включает скидки у следующих партнёров:\n• Planeta Guma — 10% на шины, диски и монтаж\n• AE Mitrovic чип-тюнинг — 10% на услуги чип-тюнинга\n• Viljuškari Adamovic — 10% на аренду вилочных погрузчиков\n• CarVertical — 10% на отчёты истории автомобиля\n\nКлуб не гарантирует постоянную доступность всех скидок и не несёт ответственности за качество услуг партнёров.`,
      },
      {
        heading: "8. Оплата",
        text: `Годовой членский взнос уплачивается авансом в день регистрации. Способы оплаты:\n• Банковская карта (Visa, Mastercard)\n• Банковский перевод на счёт Клуба\n• Наличными в офисе Клуба\n\nПри просрочке платежа более 7 дней услуги приостанавливаются без предварительного уведомления.`,
      },
      {
        heading: "9. Защита данных",
        text: `Клуб обрабатывает персональные данные (имя, e-mail, номерной знак) исключительно в целях предоставления согласованных услуг, в соответствии с сербским Законом о защите персональных данных и GDPR.\n\nДанные передаются только сервисным партнёрам, привлечённым для выполнения конкретной услуги. Член вправе в любой момент запросить доступ, исправление или удаление своих данных по электронной почте Клуба.`,
      },
      {
        heading: "10. Ответственность и юрисдикция",
        text: `Клуб не несёт ответственности за косвенный ущерб, упущенную выгоду или расходы, вызванные задержкой сервисного партнёра вследствие форс-мажора (стихийные бедствия, аварии третьих лиц, забастовки).\n\nНастоящие условия регулируются законодательством Республики Сербия. Компетентным судом для разрешения всех споров, вытекающих из настоящего соглашения, является суд г. Белграда.`,
      },
    ],
  },
};

export default function Agb() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initLang = params.get("lang") || "sr";
  const [lang, setLang] = useState(initLang);
  const [, navigate] = useLocation();

  const c = content[lang] || content.sr;

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 20px 60px" }}>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 30 }}>
        <button
          onClick={() => navigate(`/?lang=${lang}`)}
          style={{ background: "transparent", border: "1px solid var(--gold)", color: "var(--gold)", borderRadius: 6, padding: "7px 16px", cursor: "pointer", fontSize: 13 }}
        >
          ← Zurück / Nazad
        </button>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {langOptions.map(l => (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              style={{
                background: lang === l.code ? "var(--gold)" : "rgba(255,255,255,0.08)",
                color: lang === l.code ? "#0a1a2a" : "#fff",
                border: "1px solid var(--gold)",
                borderRadius: 6,
                padding: "6px 12px",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: lang === l.code ? 700 : 400,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <img src={flagUrl(l.flag)} alt={l.label} width="20" height="15" style={{ borderRadius: 2 }} />
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: "rgba(10,26,42,0.85)", borderRadius: 12, border: "1px solid rgba(197,160,89,0.3)", padding: "40px 48px" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <img src="/logo.png" alt="AMK Balkan" style={{ width: 70, marginBottom: 12, opacity: 0.9 }} />
          <h1 style={{ fontFamily: "'Cinzel Decorative', serif", color: "var(--gold)", fontSize: "1.3rem", letterSpacing: 3, margin: "0 0 8px" }}>
            AUTO MOTO KLUB BALKAN
          </h1>
          <h2 style={{ color: "#fff", fontSize: "1rem", fontWeight: 600, letterSpacing: 2, margin: "0 0 8px" }}>{c.title}</h2>
          <p style={{ color: "#888", fontSize: 12 }}>{c.lastUpdated}</p>
        </div>

        {c.sections.map((s, i) => (
          <div key={i} style={{ marginBottom: 28 }}>
            <h3 style={{ color: "var(--gold)", fontSize: "0.95rem", fontWeight: 700, marginBottom: 10, borderBottom: "1px solid rgba(197,160,89,0.2)", paddingBottom: 6 }}>
              {s.heading}
            </h3>
            <div style={{ color: "rgba(255,255,255,0.82)", fontSize: "0.88rem", lineHeight: 1.85, whiteSpace: "pre-line" }}>
              {s.text}
            </div>
          </div>
        ))}

        <div style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid rgba(197,160,89,0.2)", textAlign: "center", color: "#666", fontSize: 12 }}>
          © {new Date().getFullYear()} Auto Moto Klub Balkan · Beograd, Srbija
        </div>
      </div>
    </div>
  );
}
