import { LanguageCode, OrgBookActorRole } from '../types/fishing';

export interface PhaseETranslations {
  newRegistrationBtn: string;
  closeRegistrationBtn: string;
  orgPageBooksHeading: string;
  vaultLockedTitle: string;
  vaultLockedDesc: string;
  vaultSetupTitle: string;
  vaultSetupDesc: string;
  vaultPinLabel: string;
  vaultPinConfirmLabel: string;
  vaultPinPlaceholder: string;
  vaultPinTooShort: string;
  vaultPinMismatch: string;
  vaultPinWrong: string;
  vaultDisclaimerTitle: string;
  vaultDisclaimerText: string;
  vaultDisclaimerAccept: string;
  vaultCreateUnlockBtn: string;
  vaultUnlockBtn: string;
  vaultLockBtn: string;
  vaultUnlockedLabel: string;
  vaultForgotPresidentBtn: string;
  vaultForgotPresidentConfirm: string;
  vaultForgotDeputyHint: string;
  vaultConfirmActionBtn: string;
  vaultCancelBtn: string;
  subTabAudit: string;
  subTabSecurity: string;
  roleLabels: Record<OrgBookActorRole, string>;
  enteredByLabel: string;
  editedByLabel: string;
  editBtn: string;
  saveChangesBtn: string;
  deletePresidentOnlyHint: string;
  auditEmpty: string;
  auditHeading: string;
  auditSubtext: string;
  securityHeading: string;
  securityChangeMyPinTitle: string;
  securityOldPinLabel: string;
  securityNewPinLabel: string;
  securityChangePinBtn: string;
  securityPinUpdated: string;
  securityHoldersTitle: string;
  securityHoldersDesc: string;
  securityPinActive: string;
  securityPinNotSet: string;
  securityResetDeputyPinBtn: string;
  securityResetDeputyConfirm: string;
  securityDeputyResetDone: string;
  printAuthorCol: string;
  printAuditHeading: string;
  actionCreated: string;
  actionEdited: string;
  actionDeleted: string;
  actionPinCreated: string;
  actionPinChanged: string;
  actionPinReset: string;
}

const SR: PhaseETranslations = {
  newRegistrationBtn: 'Nova registracija',
  closeRegistrationBtn: 'Zatvori registraciju',
  orgPageBooksHeading: 'Knjigovodstvo i troškovi organizacije (zaštićeno šifrom)',
  vaultLockedTitle: 'Knjigovodstvo je zaključano šifrom',
  vaultLockedDesc:
    'Unesite svoju ličnu šifru za otvaranje finansijskih knjiga organizacije. Pristup imaju isključivo predsednik i ovlašćeni zamenici.',
  vaultSetupTitle: 'Kreirajte ličnu šifru za zaštitu knjiga',
  vaultSetupDesc:
    'Svaki ovlašćeni rukovodilac (predsednik i zamenici) formira svoju ličnu šifru. Svaki unos i izmena u knjigama trajno se beleži pod vašim imenom i funkcijom.',
  vaultPinLabel: 'Lična šifra za knjigovodstvo (min. 4 karaktera)',
  vaultPinConfirmLabel: 'Potvrdite šifru',
  vaultPinPlaceholder: 'Unesite šifru...',
  vaultPinTooShort: 'Šifra mora imati najmanje 4 karaktera.',
  vaultPinMismatch: 'Unete šifre se ne poklapaju.',
  vaultPinWrong: 'Pogrešna šifra. Pokušajte ponovo.',
  vaultDisclaimerTitle: 'Bezbednosna izjava i zaštita administratora platforme',
  vaultDisclaimerText:
    'Vaša šifra se kriptografski šifruje (SHA-256 sa slučajnim ključem) i nikada se ne čuva u čitljivom obliku. Administrator platforme nema pristup vašoj šifri niti snosi pravnu ili materijalnu odgovornost za finansijske unose, izmene ili ovlašćenja unutar organizacije. Isključivu odgovornost za vođenje knjiga i dodelu pristupa zamenicima snose predsednik i ovlašćena lica organizacije.',
  vaultDisclaimerAccept:
    'Prihvatam bezbednosnu izjavu i potvrđujem da se svi moji unosi i izmene beleže pod mojim imenom.',
  vaultCreateUnlockBtn: 'Sačuvaj šifru i otvori knjige',
  vaultUnlockBtn: 'Otključaj knjige',
  vaultLockBtn: 'Zaključaj knjige',
  vaultUnlockedLabel: 'Otključano za ovu sesiju',
  vaultForgotPresidentBtn: 'Zaboravio/la sam šifru — resetuj moju šifru',
  vaultForgotPresidentConfirm:
    'Potvrdite resetovanje vaše šifre. Stara šifra se trajno briše (ne može se videti), a događaj se upisuje u dnevnik izmena.',
  vaultForgotDeputyHint:
    'Ako ste zaboravili ličnu šifru, obratite se predsedniku organizacije — on može jednim klikom da vam resetuje šifru u sekciji Šifre i ovlašćenja.',
  vaultConfirmActionBtn: 'Potvrdi',
  vaultCancelBtn: 'Otkaži',
  subTabAudit: 'Dnevnik izmena',
  subTabSecurity: 'Šifre i zaštita',
  roleLabels: {
    predsednik: 'Predsednik',
    zamenik: 'Zamenik',
    admin: 'Admin',
  },
  enteredByLabel: 'Uneo',
  editedByLabel: 'Izmenio',
  editBtn: 'Izmeni',
  saveChangesBtn: 'Sačuvaj izmene',
  deletePresidentOnlyHint: 'Brisanje stavki dozvoljeno je samo predsedniku organizacije.',
  auditEmpty: 'Još nema zabeleženih izmena u knjigovodstvu.',
  auditHeading: 'Revizija i trag izmena (po imenu)',
  auditSubtext:
    'Svako kreiranje, izmena stavke, brisanje ili promena šifre trajno je evidentirano imenom, funkcijom i vremenom.',
  securityHeading: 'Upravljanje šiframa i pristupom knjigama',
  securityChangeMyPinTitle: 'Promeni svoju ličnu šifru',
  securityOldPinLabel: 'Trenutna šifra',
  securityNewPinLabel: 'Nova šifra (min. 4 karaktera)',
  securityChangePinBtn: 'Promeni šifru',
  securityPinUpdated: 'Vaša šifra za knjigovodstvo je uspešno promenjena.',
  securityHoldersTitle: 'Ovlašćena lica sa pristupom knjigama',
  securityHoldersDesc:
    'Predsednik može resetovati šifru opunomoćenom zameniku bez uvida u staru šifru — zamenik će pri sledećem ulazu formirati novu.',
  securityPinActive: 'Šifra aktivna',
  securityPinNotSet: 'Šifra još nije kreirana',
  securityResetDeputyPinBtn: 'Resetuj šifru zamenika',
  securityResetDeputyConfirm: 'Resetovati šifru ovog zamenika? Događaj će biti zabeležen u dnevniku izmena.',
  securityDeputyResetDone: 'Šifra zamenika je resetovana.',
  printAuthorCol: 'Uneo / Izmenio',
  printAuditHeading: 'Dnevnik izmena i odgovorna lica (poslednjih 15 radnji)',
  actionCreated: 'Unos stavke',
  actionEdited: 'Izmena stavke',
  actionDeleted: 'Brisanje stavke',
  actionPinCreated: 'Kreirana lična šifra',
  actionPinChanged: 'Promenjena lična šifra',
  actionPinReset: 'Resetovana šifra',
};

const EN: PhaseETranslations = {
  newRegistrationBtn: 'New Registration',
  closeRegistrationBtn: 'Close Registration',
  orgPageBooksHeading: 'Organization Bookkeeping & Expenses (Password Protected)',
  vaultLockedTitle: 'Bookkeeping Vault Is Locked',
  vaultLockedDesc:
    'Enter your personal password to unlock this organization’s financial books. Access is strictly limited to the president and authorized deputies.',
  vaultSetupTitle: 'Create Your Personal Bookkeeping Password',
  vaultSetupDesc:
    'Each authorized officer (president and deputies) sets their own personal password. Every entry and edit is permanently logged under your full name and role.',
  vaultPinLabel: 'Personal bookkeeping password (min. 4 characters)',
  vaultPinConfirmLabel: 'Confirm password',
  vaultPinPlaceholder: 'Enter password...',
  vaultPinTooShort: 'Password must be at least 4 characters.',
  vaultPinMismatch: 'Passwords do not match.',
  vaultPinWrong: 'Incorrect password. Please try again.',
  vaultDisclaimerTitle: 'Security Declaration & Platform Admin Protection',
  vaultDisclaimerText:
    'Your password is cryptographically hashed (salted SHA-256) and never stored in plaintext. The platform administrator has zero access to your password and bears no legal or financial liability for internal bookkeeping entries, edits, or delegated permissions. Sole responsibility rests with the organization president and authorized officers.',
  vaultDisclaimerAccept:
    'I accept this security declaration and confirm that all my entries and changes are recorded under my full name.',
  vaultCreateUnlockBtn: 'Save Password & Unlock Books',
  vaultUnlockBtn: 'Unlock Books',
  vaultLockBtn: 'Lock Books',
  vaultUnlockedLabel: 'Unlocked for this session',
  vaultForgotPresidentBtn: 'Forgot password — reset my password',
  vaultForgotPresidentConfirm:
    'Confirm resetting your password. The previous password is permanently cleared (never viewable) and this reset is recorded in the audit log.',
  vaultForgotDeputyHint:
    'If you forgot your personal password, ask the organization president to reset it in one click inside the Passwords & Security tab.',
  vaultConfirmActionBtn: 'Confirm',
  vaultCancelBtn: 'Cancel',
  subTabAudit: 'Audit Log',
  subTabSecurity: 'Passwords & Security',
  roleLabels: {
    predsednik: 'President',
    zamenik: 'Deputy',
    admin: 'Admin',
  },
  enteredByLabel: 'Entered by',
  editedByLabel: 'Edited by',
  editBtn: 'Edit',
  saveChangesBtn: 'Save Changes',
  deletePresidentOnlyHint: 'Deleting financial records is restricted to the organization president.',
  auditEmpty: 'No bookkeeping changes recorded yet.',
  auditHeading: 'Named Audit Trail',
  auditSubtext:
    'Every creation, edit, deletion, and password reset is permanently logged with full name, role, and timestamp.',
  securityHeading: 'Password & Vault Access Management',
  securityChangeMyPinTitle: 'Change My Personal Password',
  securityOldPinLabel: 'Current password',
  securityNewPinLabel: 'New password (min. 4 characters)',
  securityChangePinBtn: 'Update Password',
  securityPinUpdated: 'Your bookkeeping password has been updated.',
  securityHoldersTitle: 'Authorized Officers with Vault Access',
  securityHoldersDesc:
    'The president can reset a deputy’s password without viewing the old one — the deputy will set a fresh password on next login.',
  securityPinActive: 'Password active',
  securityPinNotSet: 'Not set yet',
  securityResetDeputyPinBtn: 'Reset Deputy Password',
  securityResetDeputyConfirm: 'Reset this deputy’s password? The action will be recorded in the audit log.',
  securityDeputyResetDone: 'Deputy password has been reset.',
  printAuthorCol: 'Entered / Edited By',
  printAuditHeading: 'Audit Trail & Responsible Officers (Last 15 Actions)',
  actionCreated: 'Entry created',
  actionEdited: 'Entry edited',
  actionDeleted: 'Entry deleted',
  actionPinCreated: 'Personal password created',
  actionPinChanged: 'Personal password changed',
  actionPinReset: 'Password reset',
};

const DE: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Neue Registrierung',
  closeRegistrationBtn: 'Registrierung schließen',
  orgPageBooksHeading: 'Vereinsbuchhaltung & Ausgaben (Passwortgeschützt)',
  vaultLockedTitle: 'Buchhaltung ist gesperrt',
  vaultLockedDesc:
    'Geben Sie Ihr persönliches Passwort ein, um die Finanzbücher der Organisation zu entsperren. Zugriff nur für Präsident und befugte Stellvertreter.',
  vaultSetupTitle: 'Persönliches Buchhaltungspasswort erstellen',
  vaultSetupDesc:
    'Jeder Berechtigte (Präsident und Stellvertreter) erstellt sein eigenes Passwort. Jeder Eintrag und jede Änderung wird dauerhaft namentlich protokolliert.',
  vaultPinLabel: 'Persönliches Passwort (mind. 4 Zeichen)',
  vaultPinConfirmLabel: 'Passwort bestätigen',
  vaultPinPlaceholder: 'Passwort eingeben...',
  vaultPinTooShort: 'Das Passwort muss mindestens 4 Zeichen lang sein.',
  vaultPinMismatch: 'Passwörter stimmen nicht überein.',
  vaultPinWrong: 'Falsches Passwort. Bitte erneut versuchen.',
  vaultDisclaimerTitle: 'Sicherheitserklärung & Schutz des Plattform-Administrators',
  vaultDisclaimerText:
    'Ihr Passwort wird kryptografisch gehasht (SHA-256 mit Salt) und niemals im Klartext gespeichert. Der Plattform-Administrator hat keinen Zugriff auf Ihr Passwort und übernimmt keine Haftung für interne Buchungen oder Berechtigungen.',
  vaultDisclaimerAccept:
    'Ich akzeptiere die Sicherheitserklärung und bestätige die namentliche Protokollierung meiner Änderungen.',
  vaultCreateUnlockBtn: 'Passwort speichern & entsperren',
  vaultUnlockBtn: 'Bücher entsperren',
  vaultLockBtn: 'Bücher sperren',
  vaultUnlockedLabel: 'Für diese Sitzung entsperrt',
  vaultForgotPresidentBtn: 'Passwort vergessen — zurücksetzen',
  vaultForgotPresidentConfirm:
    'Passwort wirklich zurücksetzen? Das alte Passwort wird gelöscht und der Vorgang im Änderungsprotokoll vermerkt.',
  vaultForgotDeputyHint:
    'Falls Sie Ihr Passwort vergessen haben, bitten Sie den Präsidenten, es unter Passwörter & Schutz zurückzusetzen.',
  vaultConfirmActionBtn: 'Bestätigen',
  vaultCancelBtn: 'Abbrechen',
  subTabAudit: 'Änderungsprotokoll',
  subTabSecurity: 'Passwörter & Schutz',
  roleLabels: { predsednik: 'Präsident', zamenik: 'Stellvertreter', admin: 'Admin' },
  enteredByLabel: 'Erstellt von',
  editedByLabel: 'Geändert von',
  editBtn: 'Bearbeiten',
  saveChangesBtn: 'Änderungen speichern',
  deletePresidentOnlyHint: 'Das Löschen von Einträgen ist nur dem Präsidenten erlaubt.',
  auditEmpty: 'Noch keine Änderungen protokolliert.',
  auditHeading: 'Namentliches Änderungsprotokoll',
  auditSubtext: 'Jede Erstellung, Änderung, Löschung und Passwortrücksetzung wird mit Namen und Zeitstempel gespeichert.',
  securityHeading: 'Passwort- & Zugriffsverwaltung',
  securityChangeMyPinTitle: 'Eigenes Passwort ändern',
  securityOldPinLabel: 'Aktuelles Passwort',
  securityNewPinLabel: 'Neues Passwort (mind. 4 Zeichen)',
  securityChangePinBtn: 'Passwort ändern',
  securityPinUpdated: 'Ihr Passwort wurde aktualisiert.',
  securityHoldersTitle: 'Berechtigte Personen',
  securityHoldersDesc: 'Der Präsident kann das Passwort eines Stellvertreters mit einem Klick zurücksetzen.',
  securityPinActive: 'Passwort aktiv',
  securityPinNotSet: 'Noch nicht erstellt',
  securityResetDeputyPinBtn: 'Passwort zurücksetzen',
  securityResetDeputyConfirm: 'Passwort dieses Stellvertreters zurücksetzen?',
  securityDeputyResetDone: 'Passwort des Stellvertreters zurückgesetzt.',
  printAuthorCol: 'Erstellt / Geändert',
  printAuditHeading: 'Änderungsprotokoll (letzte 15 Aktionen)',
  actionCreated: 'Eintrag erstellt',
  actionEdited: 'Eintrag geändert',
  actionDeleted: 'Eintrag gelöscht',
  actionPinCreated: 'Passwort erstellt',
  actionPinChanged: 'Passwort geändert',
  actionPinReset: 'Passwort zurückgesetzt',
};

const SK: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Nová registrácia',
  closeRegistrationBtn: 'Zavrieť registráciu',
  orgPageBooksHeading: 'Účtovníctvo a výdavky organizácie (chránené heslom)',
  vaultLockedTitle: 'Účtovníctvo je zamknuté heslom',
  vaultLockedDesc:
    'Zadajte svoje osobné heslo na otvorenie finančných kníh organizácie. Prístup majú iba predseda a splnomocnení zástupcovia.',
  vaultSetupTitle: 'Vytvorte si osobné heslo pre účtovníctvo',
  vaultSetupDesc:
    'Každý oprávnený zástupca si vytvorí vlastné heslo. Každý zápis aj úprava sa trvalo zaznamenáva pod vaším menom.',
  vaultPinLabel: 'Osobné heslo (min. 4 znaky)',
  vaultPinConfirmLabel: 'Potvrďte heslo',
  vaultPinPlaceholder: 'Zadajte heslo...',
  vaultPinTooShort: 'Heslo musí mať aspoň 4 znaky.',
  vaultPinMismatch: 'Heslá sa nezhodujú.',
  vaultPinWrong: 'Nesprávne heslo. Skúste to znova.',
  vaultDisclaimerTitle: 'Bezpečnostné vyhlásenie a ochrana správcu platformy',
  vaultDisclaimerText:
    'Heslo je kryptograficky hašované (SHA-256) a nikdy sa neukladá v čitateľnej forme. Správca platformy nemá prístup k heslu ani nenesie zodpovednosť za interné účtovné záznamy.',
  vaultDisclaimerAccept: 'Súhlasím s bezpečnostným vyhlásením a záznamom mojich zmien pod mojím menom.',
  vaultCreateUnlockBtn: 'Uložiť heslo a otvoriť knihy',
  vaultUnlockBtn: 'Odomknúť knihy',
  vaultLockBtn: 'Zamknúť knihy',
  vaultUnlockedLabel: 'Odomknuté pre túto reláciu',
  vaultForgotPresidentBtn: 'Zabudol som heslo — resetovať',
  vaultForgotPresidentConfirm: 'Potvrdiť resetovanie hesla? Udalosť bude zapísaná do denníka zmien.',
  vaultForgotDeputyHint: 'Ak ste zabudli heslo, požiadajte predsedu organizácie o jeho reset v sekcii Heslá a ochrana.',
  vaultConfirmActionBtn: 'Potvrdiť',
  vaultCancelBtn: 'Zrušiť',
  subTabAudit: 'Denník zmien',
  subTabSecurity: 'Heslá a ochrana',
  roleLabels: { predsednik: 'Predseda', zamenik: 'Zástupca', admin: 'Admin' },
  enteredByLabel: 'Zapísal',
  editedByLabel: 'Upravil',
  editBtn: 'Upraviť',
  saveChangesBtn: 'Uložiť zmeny',
  deletePresidentOnlyHint: 'Mazanie záznamov je povolené iba predsedovi organizácie.',
  auditEmpty: 'Zatiaľ nie sú zaznamenané žiadne zmeny.',
  auditHeading: 'Prehľad zmien podľa mena',
  auditSubtext: 'Každý zápis, úprava, zmazanie aj reset hesla sa trvalo eviduje s menom a časom.',
  securityHeading: 'Správa hesiel a prístupu',
  securityChangeMyPinTitle: 'Zmeniť osobné heslo',
  securityOldPinLabel: 'Aktuálne heslo',
  securityNewPinLabel: 'Nové heslo (min. 4 znaky)',
  securityChangePinBtn: 'Zmeniť heslo',
  securityPinUpdated: 'Vaše heslo bolo úspešne zmenené.',
  securityHoldersTitle: 'Oprávnené osoby',
  securityHoldersDesc: 'Predseda môže resetovať heslo zástupcu jedným kliknutím.',
  securityPinActive: 'Heslo aktívne',
  securityPinNotSet: 'Heslo zatiaľ nevytvorené',
  securityResetDeputyPinBtn: 'Resetovať heslo zástupcu',
  securityResetDeputyConfirm: 'Resetovať heslo tohto zástupcu?',
  securityDeputyResetDone: 'Heslo zástupcu bolo resetované.',
  printAuthorCol: 'Zapísal / Upravil',
  printAuditHeading: 'Denník zmien (posledných 15 akcií)',
  actionCreated: 'Vytvorený záznam',
  actionEdited: 'Upravený záznam',
  actionDeleted: 'Zmazaný záznam',
  actionPinCreated: 'Vytvorené heslo',
  actionPinChanged: 'Zmenené heslo',
  actionPinReset: 'Resetované heslo',
};

const HU: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Új regisztráció',
  closeRegistrationBtn: 'Regisztráció bezárása',
  orgPageBooksHeading: 'Szervezeti könyvelés és kiadások (Jelszóval védett)',
  vaultLockedTitle: 'A könyvelés jelszóval zárolva van',
  vaultLockedDesc:
    'Adja meg személyes jelszavát a pénzügyi könyvek megnyitásához. Csak az elnök és a felhatalmazott helyettesek férhetnek hozzá.',
  vaultSetupTitle: 'Személyes könyvelési jelszó létrehozása',
  vaultSetupDesc:
    'Minden jogosult vezető (elnök és helyettesek) saját jelszót állít be. Minden bejegyzés és módosítás név szerint naplózásra kerül.',
  vaultPinLabel: 'Személyes jelszó (min. 4 karakter)',
  vaultPinConfirmLabel: 'Jelszó megerősítése',
  vaultPinPlaceholder: 'Jelszó megadása...',
  vaultPinTooShort: 'A jelszónak legalább 4 karakterből kell állnia.',
  vaultPinMismatch: 'A jelszavak nem egyeznek.',
  vaultPinWrong: 'Hibás jelszó. Próbálja újra.',
  vaultDisclaimerTitle: 'Biztonsági nyilatkozat és adminisztrátori védelem',
  vaultDisclaimerText:
    'A jelszó kriptográfiailag sózott SHA-256 kivonatként kerül tárolásra, soha nem olvasható formában. A platform adminisztrátora nem látja a jelszót és nem vállal felelősséget a szervezeti könyvelés tartalmáért.',
  vaultDisclaimerAccept: 'Elfogadom a biztonsági nyilatkozatot, és tudomásul veszem a név szerinti naplózást.',
  vaultCreateUnlockBtn: 'Jelszó mentése és feloldás',
  vaultUnlockBtn: 'Könyvek feloldása',
  vaultLockBtn: 'Könyvek zárolása',
  vaultUnlockedLabel: 'Feloldva erre a munkamenetre',
  vaultForgotPresidentBtn: 'Elfelejtett jelszó — visszaállítás',
  vaultForgotPresidentConfirm: 'Megerősíti a jelszó visszaállítását? Az esemény naplózásra kerül.',
  vaultForgotDeputyHint: 'Elfelejtett jelszó esetén kérje meg az elnököt a visszaállításra a Jelszavak fülön.',
  vaultConfirmActionBtn: 'Megerősítés',
  vaultCancelBtn: 'Mégse',
  subTabAudit: 'Változásnapló',
  subTabSecurity: 'Jelszavak és védelem',
  roleLabels: { predsednik: 'Elnök', zamenik: 'Helyettes', admin: 'Admin' },
  enteredByLabel: 'Rögzítette',
  editedByLabel: 'Módosította',
  editBtn: 'Szerkesztés',
  saveChangesBtn: 'Mentés',
  deletePresidentOnlyHint: 'Tételek törlésére csak a szervezet elnöke jogosult.',
  auditEmpty: 'Még nincs naplózott módosítás.',
  auditHeading: 'Név szerinti változásnapló',
  auditSubtext: 'Minden rögzítés, módosítás, törlés és jelszó-visszaállítás névvel és időbélyeggel tárolódik.',
  securityHeading: 'Jelszó- és hozzáférés-kezelés',
  securityChangeMyPinTitle: 'Saját jelszó módosítása',
  securityOldPinLabel: 'Jelenlegi jelszó',
  securityNewPinLabel: 'Új jelszó (min. 4 karakter)',
  securityChangePinBtn: 'Jelszó frissítése',
  securityPinUpdated: 'A jelszó sikeresen módosítva.',
  securityHoldersTitle: 'Jogosult személyek',
  securityHoldersDesc: 'Az elnök egy kattintással visszaállíthatja a helyettes jelszavát.',
  securityPinActive: 'Jelszó aktív',
  securityPinNotSet: 'Nincs beállítva',
  securityResetDeputyPinBtn: 'Helyettes jelszavának törlése',
  securityResetDeputyConfirm: 'Visszaállítja a helyettes jelszavát?',
  securityDeputyResetDone: 'A helyettes jelszava visszaállítva.',
  printAuthorCol: 'Rögzítette / Módosította',
  printAuditHeading: 'Változásnapló (utolsó 15 művelet)',
  actionCreated: 'Új tétel',
  actionEdited: 'Tétel módosítva',
  actionDeleted: 'Tétel törölve',
  actionPinCreated: 'Jelszó létrehozva',
  actionPinChanged: 'Jelszó módosítva',
  actionPinReset: 'Jelszó visszaállítva',
};

const FR: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Nouvelle inscription',
  closeRegistrationBtn: 'Fermer l’inscription',
  orgPageBooksHeading: 'Comptabilité et dépenses de l’organisation (Protégé par mot de passe)',
  vaultLockedTitle: 'La comptabilité est verrouillée',
  vaultLockedDesc:
    'Entrez votre mot de passe personnel pour ouvrir les livres financiers. Accès réservé au président et aux adjoints autorisés.',
  vaultSetupTitle: 'Créer votre mot de passe personnel',
  vaultSetupDesc:
    'Chaque responsable autorisé définit son propre mot de passe. Chaque saisie et modification est enregistrée sous votre nom.',
  vaultPinLabel: 'Mot de passe personnel (min. 4 caractères)',
  vaultPinConfirmLabel: 'Confirmer le mot de passe',
  vaultPinPlaceholder: 'Saisir le mot de passe...',
  vaultPinTooShort: 'Le mot de passe doit contenir au moins 4 caractères.',
  vaultPinMismatch: 'Les mots de passe ne correspondent pas.',
  vaultPinWrong: 'Mot de passe incorrect. Veuillez réessayer.',
  vaultDisclaimerTitle: 'Déclaration de sécurité et protection de l’administrateur',
  vaultDisclaimerText:
    'Votre mot de passe est chiffré (SHA-256 salé) et jamais stocké en clair. L’administrateur de la plateforme n’a aucun accès à votre mot de passe et décline toute responsabilité concernant vos écritures comptables.',
  vaultDisclaimerAccept:
    'J’accepte cette déclaration de sécurité et confirme la traçabilité nominative de mes modifications.',
  vaultCreateUnlockBtn: 'Enregistrer et déverrouiller',
  vaultUnlockBtn: 'Déverrouiller',
  vaultLockBtn: 'Verrouiller',
  vaultUnlockedLabel: 'Déverrouillé pour cette session',
  vaultForgotPresidentBtn: 'Mot de passe oublié — réinitialiser',
  vaultForgotPresidentConfirm: 'Confirmer la réinitialisation ? L’action sera consignée dans le journal d’audit.',
  vaultForgotDeputyHint: 'Si vous avez oublié votre mot de passe, demandez au président de le réinitialiser.',
  vaultConfirmActionBtn: 'Confirmer',
  vaultCancelBtn: 'Annuler',
  subTabAudit: 'Journal d’audit',
  subTabSecurity: 'Mots de passe',
  roleLabels: { predsednik: 'Président', zamenik: 'Adjoint', admin: 'Admin' },
  enteredByLabel: 'Saisi par',
  editedByLabel: 'Modifié par',
  editBtn: 'Modifier',
  saveChangesBtn: 'Enregistrer',
  deletePresidentOnlyHint: 'La suppression est réservée au président de l’organisation.',
  auditEmpty: 'Aucune modification enregistrée.',
  auditHeading: 'Historique nominatif des modifications',
  auditSubtext: 'Chaque ajout, modification, suppression et réinitialisation est journalisé avec nom et date.',
  securityHeading: 'Gestion des mots de passe et accès',
  securityChangeMyPinTitle: 'Modifier mon mot de passe',
  securityOldPinLabel: 'Mot de passe actuel',
  securityNewPinLabel: 'Nouveau mot de passe (min. 4 caractères)',
  securityChangePinBtn: 'Mettre à jour',
  securityPinUpdated: 'Mot de passe mis à jour.',
  securityHoldersTitle: 'Responsables autorisés',
  securityHoldersDesc: 'Le président peut réinitialiser le mot de passe d’un adjoint en un clic.',
  securityPinActive: 'Actif',
  securityPinNotSet: 'Non défini',
  securityResetDeputyPinBtn: 'Réinitialiser le mot de passe',
  securityResetDeputyConfirm: 'Réinitialiser le mot de passe de cet adjoint ?',
  securityDeputyResetDone: 'Mot de passe de l’adjoint réinitialisé.',
  printAuthorCol: 'Saisi / Modifié par',
  printAuditHeading: 'Journal d’audit (15 dernières actions)',
  actionCreated: 'Entrée créée',
  actionEdited: 'Entrée modifiée',
  actionDeleted: 'Entrée supprimée',
  actionPinCreated: 'Mot de passe créé',
  actionPinChanged: 'Mot de passe modifié',
  actionPinReset: 'Mot de passe réinitialisé',
};

const ES: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Nuevo registro',
  closeRegistrationBtn: 'Cerrar registro',
  orgPageBooksHeading: 'Contabilidad y gastos de la organización (Protegido con contraseña)',
  vaultLockedTitle: 'La contabilidad está bloqueada',
  vaultLockedDesc:
    'Introduce tu contraseña personal para abrir los libros financieros. Acceso exclusivo para el presidente y delegados autorizados.',
  vaultSetupTitle: 'Crea tu contraseña personal de contabilidad',
  vaultSetupDesc:
    'Cada responsable autorizado configura su propia contraseña. Cada registro y cambio queda guardado con tu nombre y cargo.',
  vaultPinLabel: 'Contraseña personal (mín. 4 caracteres)',
  vaultPinConfirmLabel: 'Confirmar contraseña',
  vaultPinPlaceholder: 'Introduce la contraseña...',
  vaultPinTooShort: 'La contraseña debe tener al menos 4 caracteres.',
  vaultPinMismatch: 'Las contraseñas no coinciden.',
  vaultPinWrong: 'Contraseña incorrecta. Inténtalo de nuevo.',
  vaultDisclaimerTitle: 'Declaración de seguridad y protección del administrador',
  vaultDisclaimerText:
    'Tu contraseña se cifra mediante SHA-256 con salt y nunca se guarda en texto plano. El administrador de la plataforma no tiene acceso a tu contraseña ni asume responsabilidad legal por los libros contables.',
  vaultDisclaimerAccept:
    'Acepto la declaración de seguridad y confirmo que todos mis cambios se registran bajo mi nombre.',
  vaultCreateUnlockBtn: 'Guardar contraseña y abrir libros',
  vaultUnlockBtn: 'Desbloquear libros',
  vaultLockBtn: 'Bloquear libros',
  vaultUnlockedLabel: 'Desbloqueado para esta sesión',
  vaultForgotPresidentBtn: 'Olvidé mi contraseña — restablecer',
  vaultForgotPresidentConfirm: '¿Confirmar restablecimiento? El evento quedará registrado en la auditoría.',
  vaultForgotDeputyHint: 'Si olvidaste tu contraseña, pide al presidente que la restablezca en Contraseñas y seguridad.',
  vaultConfirmActionBtn: 'Confirmar',
  vaultCancelBtn: 'Cancelar',
  subTabAudit: 'Historial de cambios',
  subTabSecurity: 'Contraseñas',
  roleLabels: { predsednik: 'Presidente', zamenik: 'Delegado', admin: 'Admin' },
  enteredByLabel: 'Registrado por',
  editedByLabel: 'Editado por',
  editBtn: 'Editar',
  saveChangesBtn: 'Guardar cambios',
  deletePresidentOnlyHint: 'Solo el presidente de la organización puede eliminar registros.',
  auditEmpty: 'Aún no hay cambios registrados.',
  auditHeading: 'Registro nominal de auditoría',
  auditSubtext: 'Cada alta, edición, borrado y restablecimiento se registra con nombre, cargo y fecha.',
  securityHeading: 'Gestión de contraseñas y acceso',
  securityChangeMyPinTitle: 'Cambiar mi contraseña personal',
  securityOldPinLabel: 'Contraseña actual',
  securityNewPinLabel: 'Nueva contraseña (mín. 4 caracteres)',
  securityChangePinBtn: 'Actualizar contraseña',
  securityPinUpdated: 'Contraseña actualizada correctamente.',
  securityHoldersTitle: 'Responsables autorizados',
  securityHoldersDesc: 'El presidente puede restablecer la contraseña de un delegado en un clic.',
  securityPinActive: 'Activa',
  securityPinNotSet: 'Sin configurar',
  securityResetDeputyPinBtn: 'Restablecer contraseña',
  securityResetDeputyConfirm: '¿Restablecer la contraseña de este delegado?',
  securityDeputyResetDone: 'Contraseña del delegado restablecida.',
  printAuthorCol: 'Registrado / Editado por',
  printAuditHeading: 'Registro de auditoría (últimas 15 acciones)',
  actionCreated: 'Registro creado',
  actionEdited: 'Registro editado',
  actionDeleted: 'Registro eliminado',
  actionPinCreated: 'Contraseña creada',
  actionPinChanged: 'Contraseña cambiada',
  actionPinReset: 'Contraseña restablecida',
};

const IT: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Nuova registrazione',
  closeRegistrationBtn: 'Chiudi registrazione',
  orgPageBooksHeading: 'Contabilità e spese dell’organizzazione (Protetto da password)',
  vaultLockedTitle: 'La contabilità è bloccata',
  vaultLockedDesc:
    'Inserisci la tua password personale per aprire i libri contabili. Accesso riservato al presidente e ai vice autorizzati.',
  vaultSetupTitle: 'Crea la tua password personale per la contabilità',
  vaultSetupDesc:
    'Ogni responsabile autorizzato imposta la propria password. Ogni inserimento e modifica viene registrata con nome e ruolo.',
  vaultPinLabel: 'Password personale (min. 4 caratteri)',
  vaultPinConfirmLabel: 'Conferma password',
  vaultPinPlaceholder: 'Inserisci password...',
  vaultPinTooShort: 'La password deve contenere almeno 4 caratteri.',
  vaultPinMismatch: 'Le password non coincidono.',
  vaultPinWrong: 'Password errata. Riprova.',
  vaultDisclaimerTitle: 'Dichiarazione di sicurezza e tutela dell’amministratore',
  vaultDisclaimerText:
    'La password viene cifrata con SHA-256 e salt e non viene mai salvata in chiaro. L’amministratore della piattaforma non ha accesso alla password e non risponde dei dati contabili inseriti.',
  vaultDisclaimerAccept:
    'Accetto la dichiarazione di sicurezza e confermo la registrazione nominativa delle mie modifiche.',
  vaultCreateUnlockBtn: 'Salva password e apri libri',
  vaultUnlockBtn: 'Sblocca libri',
  vaultLockBtn: 'Blocca libri',
  vaultUnlockedLabel: 'Sbloccato per questa sessione',
  vaultForgotPresidentBtn: 'Password dimenticata — reimposta',
  vaultForgotPresidentConfirm: 'Confermi il ripristino della password? L’evento sarà registrato nello storico.',
  vaultForgotDeputyHint: 'Se hai dimenticato la password, chiedi al presidente di reimpostarla nella scheda Password.',
  vaultConfirmActionBtn: 'Conferma',
  vaultCancelBtn: 'Annulla',
  subTabAudit: 'Storico modifiche',
  subTabSecurity: 'Password e sicurezza',
  roleLabels: { predsednik: 'Presidente', zamenik: 'Vice', admin: 'Admin' },
  enteredByLabel: 'Inserito da',
  editedByLabel: 'Modificato da',
  editBtn: 'Modifica',
  saveChangesBtn: 'Salva modifiche',
  deletePresidentOnlyHint: 'L’eliminazione delle voci è riservata al presidente.',
  auditEmpty: 'Nessuna modifica registrata finora.',
  auditHeading: 'Registro nominativo delle modifiche',
  auditSubtext: 'Ogni inserimento, modifica, eliminazione e reset password è salvato con nome, ruolo e data.',
  securityHeading: 'Gestione password e accessi',
  securityChangeMyPinTitle: 'Cambia la mia password personale',
  securityOldPinLabel: 'Password attuale',
  securityNewPinLabel: 'Nuova password (min. 4 caratteri)',
  securityChangePinBtn: 'Aggiorna password',
  securityPinUpdated: 'Password aggiornata con successo.',
  securityHoldersTitle: 'Responsabili autorizzati',
  securityHoldersDesc: 'Il presidente può reimpostare la password di un vice con un clic.',
  securityPinActive: 'Attiva',
  securityPinNotSet: 'Non impostata',
  securityResetDeputyPinBtn: 'Reimposta password vice',
  securityResetDeputyConfirm: 'Reimpostare la password di questo vice?',
  securityDeputyResetDone: 'Password del vice reimpostata.',
  printAuthorCol: 'Inserito / Modificato da',
  printAuditHeading: 'Registro modifiche (ultime 15 azioni)',
  actionCreated: 'Voce creata',
  actionEdited: 'Voce modificata',
  actionDeleted: 'Voce eliminata',
  actionPinCreated: 'Password creata',
  actionPinChanged: 'Password modificata',
  actionPinReset: 'Password reimpostata',
};

const PL: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Nowa rejestracja',
  closeRegistrationBtn: 'Zamknij rejestrację',
  orgPageBooksHeading: 'Księgowość i koszty organizacji (chronione hasłem)',
  vaultUnlockBtn: 'Odblokuj księgi',
  vaultLockBtn: 'Zablokuj księgi',
  subTabAudit: 'Dziennik zmian',
  subTabSecurity: 'Hasła i ochrona',
  roleLabels: { predsednik: 'Prezes', zamenik: 'Zastępca', admin: 'Admin' },
  editBtn: 'Edytuj',
  saveChangesBtn: 'Zapisz zmiany',
};

const NL: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Nieuwe registratie',
  closeRegistrationBtn: 'Registratie sluiten',
  orgPageBooksHeading: 'Boekhouding en kosten van de vereniging (wachtwoordbeveiligd)',
  vaultUnlockBtn: 'Boeken ontgrendelen',
  vaultLockBtn: 'Boeken vergrendelen',
  subTabAudit: 'Wijzigingslog',
  subTabSecurity: 'Wachtwoorden & beveiliging',
  roleLabels: { predsednik: 'Voorzitter', zamenik: 'Vicevoorzitter', admin: 'Admin' },
  editBtn: 'Bewerken',
  saveChangesBtn: 'Wijzigingen opslaan',
};

const RO: PhaseETranslations = {
  ...EN,
  newRegistrationBtn: 'Înregistrare nouă',
  closeRegistrationBtn: 'Închide înregistrarea',
  orgPageBooksHeading: 'Contabilitate și cheltuieli organizație (protejat cu parolă)',
  vaultUnlockBtn: 'Deblochează registrele',
  vaultLockBtn: 'Blochează registrele',
  subTabAudit: 'Jurnal modificări',
  subTabSecurity: 'Parole și protecție',
  roleLabels: { predsednik: 'Președinte', zamenik: 'Vicepreședinte', admin: 'Admin' },
  editBtn: 'Editează',
  saveChangesBtn: 'Salvează modificările',
};

const PHASE_E_MAP: Record<LanguageCode, PhaseETranslations> = {
  sr: SR,
  en: EN,
  de: DE,
  sk: SK,
  hu: HU,
  fr: FR,
  es: ES,
  it: IT,
  pl: PL,
  nl: NL,
  ro: RO,
  other: EN,
};

export function getPhaseEText(lang: LanguageCode): PhaseETranslations {
  return PHASE_E_MAP[lang] || EN;
}
