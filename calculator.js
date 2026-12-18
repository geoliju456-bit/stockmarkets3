/* EasyStockMarkets – SIP, Step-up SIP and Lumpsum calculator.
   Calculation logic is unchanged from the original site:
   - SIP: each monthly instalment is added at the start of the month, then grown by annual/12.
   - Step-up SIP: the same, with the monthly instalment raised by the chosen % once each year.
   - Lumpsum: amount x (1 + annual rate) ^ years.
   The currency selector only changes number/currency formatting. It never converts amounts. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  if (!$("fields")) return;

  var currencies = {
    INR: { locale: "en-IN" }, USD: { locale: "en-US" }, EUR: { locale: "de-DE" },
    GBP: { locale: "en-GB" }, AED: { locale: "en-AE" }, CAD: { locale: "en-CA" }, AUD: { locale: "en-AU" }
  };

  var common = [
    { key: "rate", label: "Expected annual return", min: 1, max: 30, step: 0.5, def: 12, unit: "%" },
    { key: "years", label: "Investment period", min: 1, max: 40, step: 1, def: 10, unit: "yrs", suffix: " years" }
  ];
  var sipAmount = { key: "amount", label: "Monthly investment", min: 100, max: 1000000, step: 100, def: 5000, money: true };
  var config = {
    sip: [sipAmount].concat(common),
    stepup: [sipAmount].concat(common, [{ key: "step", label: "Annual step-up", min: 0, max: 50, step: 1, def: 10, unit: "%" }]),
    lumpsum: [{ key: "amount", label: "One-time investment", min: 1000, max: 10000000, step: 1000, def: 100000, money: true }].concat(common)
  };
  var headings = { sip: "Your SIP details", stepup: "Your step-up SIP details", lumpsum: "Your lumpsum details" };
  var modes = ["sip", "stepup", "lumpsum"];

  var mode = "sip";
  var currency = "INR";
  var state = { sip: {}, stepup: {}, lumpsum: {} };

  function nf(options) { return new Intl.NumberFormat(currencies[currency].locale, options); }
  function money(n) {
    return nf({ style: "currency", currency: currency, maximumFractionDigits: 0 }).format(isFinite(n) ? Math.round(n) : 0);
  }
  function plain(n) { return nf({ maximumFractionDigits: 0 }).format(Math.round(n)); }
  function symbol() {
    var part = nf({ style: "currency", currency: currency, maximumFractionDigits: 0 }).formatToParts(0)
      .filter(function (p) { return p.type === "currency"; })[0];
    return part ? part.value : currency;
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function lim(v, f) {
    if (f.money) return plain(v);
    if (f.key === "years") return v + (v === 1 ? " year" : " years");
    return v + (f.unit === "%" ? "%" : "");
  }

  function renderFields() {
    var host = $("fields");
    host.replaceChildren();
    config[mode].forEach(function (f) {
      if (state[mode][f.key] == null) state[mode][f.key] = f.def;

      var wrap = document.createElement("div");
      wrap.className = "field";

      var top = document.createElement("div");
      top.className = "field-top";
      var label = document.createElement("label");
      label.htmlFor = "number-" + f.key;
      label.textContent = f.label;

      var numberWrap = document.createElement("div");
      numberWrap.className = "number-wrap";
      var prefix = document.createElement("span");
      prefix.textContent = f.money ? symbol() : "";
      var input = document.createElement("input");
      input.id = "number-" + f.key;
      input.type = "number";
      input.inputMode = "decimal";
      input.min = f.min; input.max = f.max; input.step = f.step;
      input.value = state[mode][f.key];
      input.setAttribute("aria-describedby", "err-" + f.key);
      var suffix = document.createElement("span");
      suffix.textContent = f.unit || "";
      numberWrap.append(prefix, input, suffix);
      top.append(label, numberWrap);

      var range = document.createElement("input");
      range.type = "range";
      range.min = f.min; range.max = f.max; range.step = f.step;
      range.value = state[mode][f.key];
      range.setAttribute("aria-label", f.label + " slider");

      var limits = document.createElement("div");
      limits.className = "range-labels";
      var lo = document.createElement("span"), hi = document.createElement("span");
      lo.textContent = lim(f.min, f);
      hi.textContent = lim(f.max, f);
      limits.append(lo, hi);

      var error = document.createElement("p");
      error.className = "field-error";
      error.id = "err-" + f.key;
      error.setAttribute("role", "status");

      function setError(msg) {
        error.textContent = msg || "";
        numberWrap.classList.toggle("invalid", !!msg);
        input.setAttribute("aria-invalid", msg ? "true" : "false");
      }
      function commit(value) {
        var v = clamp(Number(value), f.min, f.max);
        if (f.key === "years") v = Math.round(v);
        state[mode][f.key] = v;
        input.value = v;
        range.value = v;
        setError("");
        calculate();
      }

      // Typing: update live while the value is valid; otherwise show a message and keep the last valid result.
      input.addEventListener("input", function () {
        var raw = input.value;
        var n = Number(raw);
        if (raw === "" || !isFinite(n) || n < f.min || n > f.max) {
          setError("Enter a value between " + (f.money ? plain(f.min) + " and " + plain(f.max) : f.min + " and " + f.max) + ".");
          return;
        }
        state[mode][f.key] = f.key === "years" ? Math.round(n) : n;
        range.value = state[mode][f.key];
        setError("");
        calculate();
      });
      // Leaving the field: snap to a valid value.
      input.addEventListener("change", function () {
        commit(input.value === "" ? state[mode][f.key] : input.value);
      });
      range.addEventListener("input", function () { commit(range.value); });

      wrap.append(top, range, limits, error);
      host.append(wrap);
    });

    $("inputHeading").textContent = headings[mode];
    modes.forEach(function (m) {
      var tab = $("tab-" + m);
      var on = m === mode;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    $("calculatorPanel").setAttribute("aria-labelledby", "tab-" + mode);
    calculate();
  }

  function project() {
    var s = state[mode], years = s.years, annual = s.rate / 100, step = s.step || 0;
    var out = [{ year: 0, invested: 0, value: 0 }];
    var invested = 0, value = 0, contribution = s.amount;
    for (var year = 1; year <= years; year++) {
      if (mode === "lumpsum") {
        invested = s.amount;
        value = s.amount * Math.pow(1 + annual, year);
      } else {
        for (var month = 0; month < 12; month++) {
          value = (value + contribution) * (1 + annual / 12);
          invested += contribution;
        }
        if (mode === "stepup") contribution *= 1 + step / 100;
      }
      out.push({ year: year, invested: invested, value: value });
    }
    return out;
  }

  function drawChart(points) {
    var svg = $("growthChart"), W = 520, H = 230, L = 55, R = 12, T = 12, B = 28;
    var max = Math.max.apply(null, [1].concat(points.map(function (p) { return p.value; })));
    var x = function (i) { return L + (W - L - R) * i / (points.length - 1 || 1); };
    var y = function (v) { return T + (H - T - B) * (1 - v / max); };
    var m = "";
    for (var t = 0; t <= 4; t++) {
      var yy = T + (H - T - B) * t / 4;
      m += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '"/>';
      m += '<text x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' +
        (max * (1 - t / 4)).toLocaleString(currencies[currency].locale, { notation: "compact", maximumFractionDigits: 1 }) + "</text>";
    }
    var every = Math.max(1, Math.ceil((points.length - 1) / 6));
    for (var i = 0; i < points.length; i += every) {
      m += '<text x="' + x(i) + '" y="' + (H - 7) + '" text-anchor="middle">' + points[i].year + "y</text>";
    }
    var line = function (key) { return points.map(function (p, i) { return x(i) + "," + y(p[key]); }).join(" "); };
    var attrs = ' fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    m += '<polyline class="line-value" points="' + line("value") + '"' + attrs + "/>";
    m += '<polyline class="line-invested" points="' + line("invested") + '"' + attrs + "/>";
    svg.innerHTML = m;
    var last = points[points.length - 1];
    svg.setAttribute("aria-label", "Line chart over " + last.year + " years: invested amount grows to " +
      money(last.invested) + " and estimated value grows to " + money(last.value) + ".");
  }

  function calculate() {
    if (!state[mode].amount) return;
    var points = project(), last = points[points.length - 1];
    var gain = Math.max(0, last.value - last.invested);
    $("totalValue").textContent = money(last.value);
    $("investedValue").textContent = money(last.invested);
    $("gainValue").textContent = money(gain);
    $("periodValue").textContent = state[mode].years + (state[mode].years === 1 ? " year" : " years");
    $("multipleValue").textContent = (last.invested > 0 ? last.value / last.invested : 0).toFixed(2) + "\u00d7";
    $("growthNote").textContent = "Estimated value after " + state[mode].years + (state[mode].years === 1 ? " year" : " years");
    var pct = last.value > 0 ? Math.min(100, last.invested / last.value * 100) : 0;
    $("investedBar").style.width = pct + "%";
    $("gainBar").style.width = (100 - pct) + "%";
    $("yearRows").innerHTML = points.slice(1).map(function (p) {
      return "<tr><td>" + p.year + "</td><td>" + money(p.invested) + "</td><td>" + money(p.value - p.invested) + "</td><td>" + money(p.value) + "</td></tr>";
    }).join("");
    drawChart(points);
  }

  modes.forEach(function (m, idx) {
    var tab = $("tab-" + m);
    tab.addEventListener("click", function () { mode = m; renderFields(); });
    tab.addEventListener("keydown", function (e) {
      var next = e.key === "ArrowRight" ? idx + 1 : e.key === "ArrowLeft" ? idx - 1 : null;
      if (next === null) return;
      e.preventDefault();
      mode = modes[(next + modes.length) % modes.length];
      renderFields();
      $("tab-" + mode).focus();
    });
  });
  $("currency").addEventListener("change", function (e) { currency = e.target.value; renderFields(); });

  renderFields();
})();
