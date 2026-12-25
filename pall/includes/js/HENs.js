var GOLDHEN_VERSIONS = {
    'GHv2.4b19.3':  'goldhen_v2.4b19.3.bin',
    'GHv2.4b19':    'goldhen_v2.4b19.bin',
    'GHv2.4b18.14': 'goldhen_v2.4b18.14.bin',
    'GHv2.4b18.13': 'goldhen_v2.4b18.13.bin',
    'GHv2.4b18.12': 'goldhen_v2.4b18.12.bin',
    'GHv2.4b18.10': 'goldhen_v2.4b18.10.bin',
};

var GOLDHEN_DEFAULT = 'GHv2.4b19.3'; // Newest bundled beta; use a firmware-specific fallback where required.
var HEN_BASE_PATH   = './includes/payloads/HEN/';
var DEFAULT_HEN     = 'GoldHEN';
var AUTO_JB_SESSION_INIT_KEY = 'pallAutoJbSessionInit';
var AUTO_JB_SESSION_INIT_VERSION = 'build5';

function getGoldHENDefaultForFirmware(firmware) {
    var fw = parseFloat(firmware || getPs4FwVersion());
    // The 473-507 offline manifest contains only b18.13 and b18.12.
    // b18.13 is the newest GoldHEN payload actually available in that cache.
    if (!isNaN(fw) && fw >= 5.05 && fw <= 5.07) return 'GHv2.4b18.13';
    return GOLDHEN_DEFAULT;
}

function isGoldHENFirmwareSupported(firmware) {
    var fwVersion = firmware || getPs4FwVersion();
    var fw = parseFloat(fwVersion);
    if (isNaN(fw) || fw < 5.05 || fw > 14.05) return false;
    return isFirmwareSupported(fw) && hasFirmwareCachePage(fwVersion);
}

function applyAutoJbPreferenceMigration() {
    var fwVersion = getPs4FwVersion();
    var fw = parseFloat(fwVersion);
    if (!isPS4Console() || isNaN(fw) || !isFirmwareSupported(fw) || !hasFirmwareCachePage(fwVersion)) return;

    // This host is automatic-only on supported PS4 firmware.
    storage.set('autoJb', true);
    // Initialize the session once, but preserve the false value jailbreak() sets
    // after an attempt so a same-session reload cannot create an exploit loop.
    if (storage.session.getString(AUTO_JB_SESSION_INIT_KEY, '') !== AUTO_JB_SESSION_INIT_VERSION) {
        storage.session.set('autoJb', true);
        storage.session.set(AUTO_JB_SESSION_INIT_KEY, AUTO_JB_SESSION_INIT_VERSION);
    }
}

function GoldHEN() {
    var fwVersion = getPs4FwVersion();
    var version = storage.getString('GHVer', getGoldHENDefaultForFirmware(fwVersion));
    if (!GOLDHEN_VERSIONS[version] || (isPS4Console() && !isGoldHENVersionAllowed(version))) {
        version = getGoldHENDefaultForFirmware(fwVersion);
    }
    var filename = GOLDHEN_VERSIONS[version] || GOLDHEN_VERSIONS[GOLDHEN_DEFAULT];
    storage.session.set('payload_path', HEN_BASE_PATH + filename);
}

function PS4HEN() {
    var PS4HENFile = '';
    if (getPs4FwVersion() == 4.74) PS4HENFile = 'PS4HEN-474.bin';
    else if (getPs4FwVersion() == 4.55) PS4HENFile = 'PS4HEN-455.bin';
    else PS4HENFile = 'PS4HEN.bin';

    storage.session.set('payload_path', HEN_BASE_PATH + PS4HENFile);
}

function nexHEN() {
    storage.session.set('payload_path', HEN_BASE_PATH + 'nexHEN-ps4.bin');
}

function chooseHEN() {
    if (user.currentJbFlavor === 'PS4HEN') {
        PS4HEN();
    } else if (user.currentJbFlavor === 'nexHEN') {
        nexHEN();
    } else {
        GoldHEN();
    }
}

function setGoldHENVer(value) {
    var firmwareDefault = getGoldHENDefaultForFirmware(getPs4FwVersion());
    if (!GOLDHEN_VERSIONS[value] || !isGoldHENVersionAllowed(value)) {
        alert(window.lang.unsupportedFirmware + user.ps4Fw);
        value = firmwareDefault;
        var goldHenRadio = document.querySelector('input[name="goldhen"][value="' + firmwareDefault + '"]');
        if (goldHenRadio) goldHenRadio.checked = true;
    }
    storage.set('GHVer', value);
}

function loadGoldHENVer() {
    var fwVersion = getPs4FwVersion();
    var goldHenVer = storage.getString('GHVer', getGoldHENDefaultForFirmware(fwVersion));

    // On supported GoldHEN firmware, always use the newest version present in that firmware's offline cache.
    if (isGoldHENFirmwareSupported(fwVersion)) {
        goldHenVer = getGoldHENDefaultForFirmware(fwVersion);
        storage.set('GHVer', goldHenVer);
    } else if (!GOLDHEN_VERSIONS[goldHenVer]) {
        goldHenVer = getGoldHENDefaultForFirmware(fwVersion);
    }

    var goldHenRadio = document.querySelector('input[name="goldhen"][value="' + goldHenVer + '"]');
    if (goldHenRadio) goldHenRadio.checked = true;
}

function isGoldHENVersionAllowed(version) {
    var fw = parseFloat(getPs4FwVersion());
    if (isNaN(fw)) return !!GOLDHEN_VERSIONS[version];
    if (fw < 5.05 || fw > 14.05) return false;

    // The 473-507 manifest only includes these two GoldHEN files.
    if (fw >= 5.05 && fw <= 5.07) {
        return version === 'GHv2.4b18.13' || version === 'GHv2.4b18.12';
    }

    if (fw >= 14.05) {
        return version === GOLDHEN_DEFAULT || version === 'GHv2.4b18.13' || version === 'GHv2.4b18.14' || version === 'GHv2.4b19';
    }

    // Firmware > 13.00: use only the versions included for this firmware family.
    if (fw > 13.00) {
        return version === GOLDHEN_DEFAULT || version === 'GHv2.4b18.12' || version === 'GHv2.4b18.13' || version === 'GHv2.4b18.14' || version === 'GHv2.4b19';
    }

    // 6.00–6.70 support starts at GoldHEN b19; b19.3 is also bundled for this range.
    if (fw >= 6.00 && fw <= 6.70) {
        return version === GOLDHEN_DEFAULT || version === 'GHv2.4b19';
    }

    return !!GOLDHEN_VERSIONS[version];
}

function saveJbFlavor(name, value) {
    storage.set('jailbreakFlavor', value);
    var otherName = (name === 'hen') ? 'hen2' : 'hen';
    var otherHenRadio = document.querySelector('input[name="' + otherName + '"][value="' + value + '"]');
    if (otherHenRadio) otherHenRadio.checked = true;
    user.currentJbFlavor = value;
    chooseHEN();
}

function loadJbFlavor() {
    applyAutoJbPreferenceMigration();

    var flavor = user.currentJbFlavor || DEFAULT_HEN;
    if (isGoldHENFirmwareSupported(getPs4FwVersion())) {
        // Override any older saved HEN choice on firmware where GoldHEN and its cache are available.
        flavor = 'GoldHEN';
        user.currentJbFlavor = flavor;
        storage.set('jailbreakFlavor', flavor);
    }

    var henRadio = document.querySelector('input[name="hen"][value="' + flavor + '"]');
    var hen2Radio = document.querySelector('input[name="hen2"][value="' + flavor + '"]');
    if (henRadio) henRadio.checked = true;
    if (hen2Radio) hen2Radio.checked = true;
}

// Show or hide HEN radio buttons based on firmware support.
function updateHenFlavorVisibility(fwVersion) {
    var fwNum = parseFloat(fwVersion);
    if (isNaN(fwNum)) return;
    var hideGoldHEN = (fwNum > 14.05 || fwNum < 5.05) ? true : false;
    var hidenexHEN = (fwNum > 14.05 || fwNum < 4.74) ? true : false;
    var hidePS4HEN = (fwNum > 14.05 && fwNum != 4.55 && fwNum != 4.74) ? true : false;

    var goldHenInputInitial = document.getElementById('goldhen-label-initial');
    var goldHenInputExploit = document.getElementById('goldhen-label-exploit');
    var goldHenVersionSelector = document.getElementById('chooseGoldHEN');
    var nexHENInputInitial = document.getElementById('nexHEN-label-initial');
    var nexHENInputExploit = document.getElementById('nexHEN-label-exploit');
    var PS4HENInputInitial = document.getElementById('PS4HEN-label-initial');
    var PS4HENInputExploit = document.getElementById('PS4HEN-label-exploit');

    if (hideGoldHEN) {
        if (goldHenInputInitial && goldHenInputExploit && goldHenVersionSelector) {
            toggleVisibility(goldHenInputInitial.id, !hideGoldHEN);
            toggleVisibility(goldHenInputExploit.id, !hideGoldHEN);
            toggleVisibility(goldHenVersionSelector.id, !hideGoldHEN);
        }
        var henInputs = document.querySelectorAll(
            'input[name="hen"][value="PS4HEN"], input[name="hen2"][value="PS4HEN"]'
        );
        for (var i = 0; i < henInputs.length; i++) henInputs[i].checked = true;
        user.currentJbFlavor = 'PS4HEN';
        storage.set('jailbreakFlavor', 'PS4HEN');
    }

    toggleVisibility(nexHENInputInitial.id, !hidenexHEN);
    toggleVisibility(nexHENInputExploit.id, !hidenexHEN);
    toggleVisibility(PS4HENInputInitial.id, !hidePS4HEN);
    toggleVisibility(PS4HENInputExploit.id, !hidePS4HEN);
}
