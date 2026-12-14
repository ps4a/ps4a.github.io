// Handles automatic jailbreak retry logic and countdown timers.

function setAutoJbRetry(checked) {
    storage.set('autoJbRetry', checked);
    storage.session.set('autoJbRetry', checked);

    if (!checked) return;
    if (confirm(window.lang.autoJbRetryConfirm)) jailbreak();
}

function setAutoJb(checked) {
    storage.set('autoJb', checked);
    storage.session.set('autoJb', checked);
}


// ---- Memory-safe retry: a failed attempt leaves WebKit heap filled with spray
// objects, so retrying in the same document ends with "not enough memory".
// Reloading gives the next attempt a fresh heap. Limited to a few reloads.
function startJailbreakAttempt() {
    var n = 0;
    try { n = parseInt(sessionStorage.getItem('jbAttempts') || '0', 10) || 0; } catch (e) {}
    if (n > 0 && n < 4) {
        try { sessionStorage.setItem('jbAttempts', String(n + 1)); } catch (e) {}
        location.reload();
        return;
    }
    try { sessionStorage.setItem('jbAttempts', '1'); } catch (e) {}
    try { if (typeof terminateCache === 'function') terminateCache(); } catch (e) {}
    jailbreak();
}

function resetJbAttempts() {
    try { sessionStorage.setItem('jbAttempts', '0'); } catch (e) {}
}

// When jailbreak succeeds, this will be stopped
function autoJailbreak() {
    // used for 6.7x jailbreak when userland is loaded
    var jbNow = storage.session.getBoolean('jailbreakNow', false);
    if (jbNow) {
        // keep jailbreakNow so badHoistJailbreak() proceeds to the entrypoint
        // instead of setting it again and reloading (endless reload loop)
        jailbreak();
        return;
    }

    // auto jailbreak timer UI update
    document.getElementById('autoJbTimerText').innerText = getAutoJbTimer();

    // Auto jailbreak retry logic
    var autoJbRetryChecked = storage.getBoolean('autoJbRetry', true);
    var autoJbRetrySessionChecked = storage.session.getBoolean('autoJbRetry', false);
    if (ui.autoJbRetry) ui.autoJbRetry.checked = autoJbRetryChecked;

    // Auto jailbreak logic
    var autoJbChecked = storage.getBoolean('autoJb', false);
    var autoJbSessionChecked = storage.session.getBoolean('autoJb', true);
    if (ui.autoJb) ui.autoJb.checked = autoJbChecked;

    // check if supported ps4
    var isSupported = isFirmwareSupported(window.ps4Fw);
    if (!isSupported || !window.ps4Fw) return;

    // If auto jb retry is checked and previous jailbreak attempt was unsuccessful, retry jailbreak with a timer
    if (autoJbRetryChecked && autoJbRetrySessionChecked) {
        autoJailbreakTimer();
        return;
    }

    // If auto jb is checked and autoJb session value is false, execute jailbreak with a timer
    if (autoJbChecked && autoJbSessionChecked) {
        autoJailbreakTimer(true);
    }
}

// Storage retry value true but no sessionStorage value? use timer.
function autoJailbreakTimer(permanentJb) {
    var timer = getAutoJbTimer();
    // skip timer if timer is set to 0
    if (timer <= 0 && storage.session.getBoolean('autoJbRetry', true)){
        toggleVisibility('autoJbTempStop');
        startJailbreakAttempt();
        return;
    }

    if (ui.stopAutoJbBtn) toggleVisibility(ui.stopAutoJbBtn.id);
    // check if language values are available, if not, use default values
    var autoJbRetryText = lang.autoJbRetry || "Retrying in {seconds} seconds...";
    var autoJbText = lang.autoJb || "Auto-Jailbreak enabled. Executing in {seconds} seconds...";
    var message = permanentJb ? autoJbText : autoJbRetryText;

    // paste this again so it displays immediately on page load
    if (ui.clickToStartText) {
        ui.clickToStartText.textContent = message.replace('{seconds}', timer);
        ui.clickToStartText.style.fontSize = "15px";
    }
    autoJbInterval = setInterval(function () {
        timer--;
        if (ui.clickToStartText) {
            ui.clickToStartText.textContent = message.replace('{seconds}', timer);
            ui.clickToStartText.style.fontSize = "15px";
        }
        if (timer <= 0) {
            clearInterval(autoJbInterval);
            startJailbreakAttempt();
        }
    }, 1000);
}

function setReloadAfterJb(checked) {
    storage.set('reloadAfterJb', checked);
}

function getReloadAfterJb() {
    var checked = getReloadAfterJbValue();
    var input = document.getElementById('reloadAfterJbInput');
    if (input) input.checked = checked;
    return checked;
}

function getAutoJbTimer() {
    return storage.getNumber('autoJbTimer', defaultAutoJbTimer);
}

function changeAutoJbTimer(operator) {
    var autoJbTimer = getAutoJbTimer();
    if (operator == '+') autoJbTimer++;

    else if (operator == '-' && !(autoJbTimer < 0)) {
        if (autoJbTimer <= 0) return;
        autoJbTimer--;
    }
    else autoJbTimer = defaultAutoJbTimer;

    storage.set('autoJbTimer', autoJbTimer);

    document.getElementById('autoJbTimerText').textContent = autoJbTimer;
}