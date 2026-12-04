/* Cycle for Change — events directory client script.
   (The tally line is painted by /chrome.js.)
   2. Countdown: [data-countdown="YYYY-MM-DD"] → "in 42 days".
   3. Weather: [data-weather] with data-lat/lon/tz and optional
      data-event-date. Fetches Open-Meteo (no key, free for non-commercial use)
      and paints now + the sun, the next ride window hour by hour, and the week
      as rows (up to 16 days when the event falls inside, its days marked). */
(function () {
  "use strict";

  // —— 2. countdown ————————————————————————————————————————————————————————
  document.querySelectorAll("[data-countdown]").forEach(function (el) {
    var iso = el.getAttribute("data-countdown");
    if (!iso) return;
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var then = new Date(iso + "T00:00:00");
    var days = Math.round((then - now) / 86400000);
    if (days > 1) el.textContent = "in " + days + " days";
    else if (days === 1) el.textContent = "tomorrow";
    else if (days === 0) el.textContent = "today";
    else el.textContent = "";
  });

  // —— 3. weather ——————————————————————————————————————————————————————————
  var WMO = {
    0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Fog", 48: "Fog", 51: "Drizzle", 53: "Drizzle", 55: "Drizzle",
    56: "Freezing drizzle", 57: "Freezing drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
    66: "Freezing rain", 67: "Freezing rain", 71: "Light snow", 73: "Snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Showers", 81: "Showers", 82: "Heavy showers", 85: "Snow showers", 86: "Snow showers",
    95: "Thunderstorm", 96: "Thunderstorm, hail", 99: "Thunderstorm, hail"
  };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dayLabel(iso, todayIso) {
    if (iso === todayIso) return "Today";
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  }
  function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }
  function localIso(tz) {
    try {
      var p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      return p; // en-CA gives YYYY-MM-DD
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  /* Dec 3, 2026 (Robert: "we can do better with the weather"): a rider's questions, in order. What's it like out
     now (with the sun times), what the next ride window looks like hour by hour (this morning before 9, else
     tomorrow from sunrise), then the week as rows: high and low, rain, wind and where it comes from. The month
     we're in is marked on the year chart the build drew. */
  var DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  function dir(deg) { return deg == null ? "" : DIRS[Math.round(((deg % 360) + 360) % 360 / 45) % 8]; }
  function clock(iso) {
    var h = Number(iso.slice(11, 13)), m = iso.slice(14, 16);
    return (h % 12 || 12) + (m === "00" ? "" : ":" + m) + (h < 12 ? " am" : " pm");
  }
  function hourLabel(h) { return (h % 12 || 12) + (h < 12 ? " am" : " pm"); }
  function wxMark(code, hi, cls) {
    var id = code >= 51 ? "rain" : code >= 2 ? "cloud" : (hi != null && hi >= 95 ? "heat" : "sun");
    return '<svg class="mk ' + (cls || "mk--wx") + '" aria-hidden="true" focusable="false"><use href="/rides/marks.svg#m-' + id + '"/></svg>';
  }
  function wind(mph, deg) { return mph == null ? "" : Math.round(mph) + " mph" + (deg != null ? " " + dir(deg) : ""); }

  document.querySelectorAll("[data-weather]").forEach(function (box) {
    var lat = box.getAttribute("data-lat"), lon = box.getAttribute("data-lon"), tz = box.getAttribute("data-tz") || "auto";
    var place = box.getAttribute("data-place") || "";
    var eventDate = box.getAttribute("data-event-date");
    var eventEnd = box.getAttribute("data-event-end") || eventDate;
    var today = localIso(tz);
    var ahead = eventDate ? daysBetween(today, eventDate) : null;
    var days = 7;
    if (ahead != null && ahead >= 0 && ahead <= 15) days = Math.min(16, Math.max(7, daysBetween(today, eventEnd) + 1));

    // the month we're in, on the year chart
    var room = box.closest(".weather");
    var mNow = Number(today.slice(5, 7));
    if (room) room.querySelectorAll('.wx-yr-c[data-m="' + mNow + '"]').forEach(function (c) { c.classList.add("is-now"); });

    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) +
      "&current=temperature_2m,apparent_temperature,wind_speed_10m,wind_direction_10m,weather_code" +
      "&hourly=temperature_2m,precipitation_probability,wind_speed_10m,wind_direction_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,sunrise,sunset" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=" + encodeURIComponent(tz) + "&forecast_days=" + Math.max(days, 2);

    fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      var c = d.current || {}, dy = d.daily || {}, hr = d.hourly || {};
      var html = "";

      // —— now, and the sun
      if (c.temperature_2m != null) {
        html += '<div class="wx-top"><p class="wx-now">' + wxMark(c.weather_code, c.temperature_2m, "mk--wx-now") +
          '<b class="num">' + Math.round(c.temperature_2m) + '°</b><span><strong>' + esc(WMO[c.weather_code] || "Now") + "</strong>" +
          (c.apparent_temperature != null ? "Feels like " + Math.round(c.apparent_temperature) + "°" : "") +
          (c.wind_speed_10m != null ? "<br>Wind " + esc(wind(c.wind_speed_10m, c.wind_direction_10m)) : "") + "</span></p>" +
          (dy.sunrise && dy.sunrise[0] ? '<p class="wx-sun"><span>Sunrise <b class="num">' + clock(dy.sunrise[0]) + '</b></span><span>Sunset <b class="num">' + clock(dy.sunset[0]) + "</b></span></p>" : "") +
          "</div>";
      }

      // —— the next ride window: six hours from first light
      if (hr.time && hr.time.length && dy.sunrise) {
        var nowH = c.time ? Number(c.time.slice(11, 13)) : 12;
        var day = nowH < 9 ? 0 : 1;
        var rise = Number((dy.sunrise[day] || "T06").slice(11, 13));
        var from = day === 0 ? Math.max(nowH, rise) : rise;
        var cells = "";
        for (var h = from; h < from + 6 && h < 24; h++) {
          var i = day * 24 + h;
          if (hr.temperature_2m[i] == null) continue;
          var t = Math.round(hr.temperature_2m[i]), ws = hr.wind_speed_10m[i] == null ? null : Math.round(hr.wind_speed_10m[i]), wd = dir(hr.wind_direction_10m[i]), pr = hr.precipitation_probability[i];
          cells += '<li aria-label="' + esc(hourLabel(h) + ": " + t + "°" + (ws != null ? ", wind " + ws + " mph from " + wd : "") + (pr != null ? ", " + pr + "% chance of rain" : "")) + '"><span class="wx-h">' + hourLabel(h) + "</span>" + wxMark(hr.weather_code[i], hr.temperature_2m[i]) +
            '<b class="num">' + t + "°</b>" +
            '<span class="wx-hx">' + (ws != null ? esc(wd + " " + ws) : "") + "</span>" +
            '<span class="wx-hx">' + (pr != null ? pr + "%" : "") + "</span></li>";
        }
        if (cells) html += '<div class="wx-ride"><h3>' + (day === 0 ? "This morning" : "Tomorrow morning") + '</h3><ol class="wx-hours">' + cells + '</ol><p class="wx-hkey" aria-hidden="true">Each hour: temperature, wind (where it comes from, mph), chance of rain.</p></div>';
      }

      // —— the week, one row a day
      if (dy.time && dy.time.length) {
        html += '<div class="wx-week"><h3>The next ' + dy.time.length + ' days</h3><table class="wx-tbl"><thead><tr><th scope="col">Day</th><th scope="col">High / low</th><th scope="col">Rain</th><th scope="col">Wind<span class="visually-hidden">, mph</span></th></tr></thead><tbody>';
        dy.time.forEach(function (iso, i) {
          var isEvent = eventDate && iso >= eventDate && iso <= eventEnd;
          var dd = new Date(iso + "T12:00:00");
          var name = iso === today ? "Today" : dd.toLocaleDateString("en-US", { weekday: "short" });
          html += '<tr' + (isEvent ? ' class="is-event"' : "") + '><th scope="row">' + wxMark(dy.weather_code[i], dy.temperature_2m_max[i]) +
            '<span><span class="wx-day1">' + esc(name) + ' <span class="wx-date num">' + esc(dd.toLocaleDateString("en-US", { month: "short", day: "numeric" })) + "</span></span>" + (isEvent ? ' <em class="wx-ev">Ride day</em>' : "") + "<small>" + esc(WMO[dy.weather_code[i]] || "") + "</small></span></th>" +
            '<td><b class="num">' + Math.round(dy.temperature_2m_max[i]) + '°</b><span class="num"> / ' + Math.round(dy.temperature_2m_min[i]) + "°</span></td>" +
            '<td class="num">' + (dy.precipitation_probability_max[i] != null ? dy.precipitation_probability_max[i] + "%" : "–") + "</td>" +
            '<td class="num">' + (dy.wind_speed_10m_max[i] != null ? esc(dir(dy.wind_direction_10m_dominant[i]) + " " + Math.round(dy.wind_speed_10m_max[i])) : "–") +
            (dy.wind_gusts_10m_max[i] != null && dy.wind_gusts_10m_max[i] >= (dy.wind_speed_10m_max[i] || 0) + 8 ? "<small>gusts " + Math.round(dy.wind_gusts_10m_max[i]) + "</small>" : "") + "</td></tr>";
        });
        html += '</tbody></table><p class="wx-hkey" aria-hidden="true">Wind: where it comes from, and its top speed in mph.</p></div>';
      }
      if (eventDate && ahead > 15) html += '<p class="wx-event-note">The ride is ' + ahead + " days out. Its own forecast opens about two weeks before; until then, the usual weather for its dates is above.</p>";
      else if (eventDate && ahead < 0 && daysBetween(today, eventEnd) < 0) html += '<p class="wx-event-note">This edition has passed. The forecast is for ' + esc(place || "the town") + " this week.</p>";
      box.innerHTML = html || '<p class="wx-status">No forecast came back.</p>';
    }).catch(function () {
      box.innerHTML = '<p class="wx-status">The forecast didn’t load. Try <a href="https://forecast.weather.gov/MapClick.php?lat=' + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon) + '" rel="noopener">weather.gov</a>.</p>';
    });
  });

  // —— 4. Pass 35: "What do you need?" — show only the cards that do it ——————————————
  document.querySelectorAll("[data-place-filter]").forEach(function (box) {
    var list = box.nextElementSibling;
    while (list && !list.classList.contains("places")) list = list.nextElementSibling;
    if (!list) return;
    var cards = list.querySelectorAll(":scope > li");
    var btns = box.querySelectorAll(".pfil");
    var note = box.querySelector(".place-filter-note");
    function apply(key, label) {
      var n = 0;
      cards.forEach(function (li) {
        var on = !key || (" " + (li.getAttribute("data-f") || "") + " ").indexOf(" " + key + " ") > -1;
        li.hidden = !on; if (on) n++;
      });
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-f") === key)); });
      note.innerHTML = key ? "Showing " + n + " of " + cards.length + " (" + esc(label) + "). <button type=\"button\">Show all</button>" : "";
      var all = note.querySelector("button");
      if (all) all.addEventListener("click", function () { apply(null); btns[0].focus(); });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var key = b.getAttribute("data-f");
        apply(b.getAttribute("aria-pressed") === "true" ? null : key, b.querySelector("span").textContent);
      });
    });
    box.hidden = false;
  });
})();
