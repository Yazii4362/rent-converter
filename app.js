/* 전월세계산 · 전환율 + 보증금 손익분기 */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };

  function n(v) { return parseFloat(v) || 0; }
  function man(v) { return Math.round(v * 10) / 10; }
  function won(v) { return Math.round(v).toLocaleString("ko-KR"); }
  function fmtMan(v) { return man(v).toLocaleString("ko-KR"); }

  function render() {
    var depNow = n($("#depNow").value);
    var rentNow = n($("#rentNow").value);
    var depNew = n($("#depNew").value);
    var rate = n($("#rate").value);
    var baseRate = n($("#baseRate").value);
    var loanRate = n($("#loanRate").value);

    var legal = baseRate + 2;
    $("#legalCap").textContent = legal.toFixed(2).replace(/0$/, "") + "%";
    $("#legalCap").style.color = rate > legal + 0.001 ? "var(--danger)" : "inherit";

    var diff = depNew - depNow;                  // 만원 단위 증액
    var monthlyShift = (diff * rate) / 100 / 12; // 만원 단위 월세 변화
    var rentNew = Math.max(0, rentNow - monthlyShift);

    var saving = monthlyShift;                    // 증액 시 월세 감소(만원)
    var interest = loanRate > 0 && diff > 0 ? (diff * loanRate) / 100 / 12 : 0;
    var net = saving - interest;                  // 만원/월
    var depositPerBillion = (10000 * rate) / 100 / 12; // 1억원당 월세(만원)

    var pill = $("#resPill");
    if (rate > legal + 0.001) {
      pill.className = "pill pill--warn";
      pill.textContent = "법정 상한 초과";
    } else {
      pill.className = "pill pill--brand";
      pill.textContent = diff >= 0 ? "보증금 ↑" : "보증금 ↓";
    }

    var verdict, verdictClass;
    if (diff <= 0) {
      verdict = "보증금을 낮추는 조건입니다. 목돈은 줄지만 월세 부담이 늘어납니다.";
      verdictClass = "box";
    } else if (loanRate <= 0) {
      verdict = "대출 없이 보증금만 올리는 경우, 월세 " + fmtMan(saving) + "만원이 그대로 절약됩니다.";
      verdictClass = "box box--ok";
    } else if (net > 0) {
      verdict = "대출 금리(" + loanRate + "%)가 전환율(" + rate + "%)보다 낮아, 매달 " + fmtMan(net) + "만원이 남습니다. 보증금을 올리는 쪽이 유리합니다.";
      verdictClass = "box box--ok";
    } else if (net < 0) {
      verdict = "대출 금리(" + loanRate + "%)가 전환율(" + rate + "%)보다 높아, 매달 " + fmtMan(Math.abs(net)) + "만원 손해입니다. 월세를 유지하는 편이 낫습니다.";
      verdictClass = "box box--warn";
    } else {
      verdict = "대출 금리와 전환율이 같아 손익이 0입니다. 부대비용을 고려하면 월세를 유지하는 편이 조금 유리합니다.";
      verdictClass = "box";
    }

    $("#resTitle").textContent = "조정 후 예상 월세";
    $("#resBody").innerHTML =
      '<div class="result__big">' + fmtMan(rentNew) + "<small>만원 / 월</small></div>" +
      '<p class="result__sub">보증금 ' + fmtMan(depNew) + "만원 기준 · 전환율 " + rate + "%</p>" +
      '<ul class="kv">' +
        '<li><span class="k">현재 조건</span><span class="v">보증금 ' + fmtMan(depNow) + " / 월세 " + fmtMan(rentNow) + "</span></li>" +
        '<li><span class="k">보증금 증감</span><span class="v">' + (diff >= 0 ? "+" : "") + fmtMan(diff) + " 만원</span></li>" +
        '<li><span class="k">월세 ' + (diff >= 0 ? "감소" : "증가") + "</span><span class=\"v\">" + fmtMan(Math.abs(monthlyShift)) + " 만원</span></li>" +
        '<li><span class="k">보증금 1억당 월세</span><span class="v">' + fmtMan(depositPerBillion) + " 만원</span></li>" +
        (diff > 0 && loanRate > 0 ? '<li><span class="k">대출 이자 (월)</span><span class="v">' + fmtMan(interest) + " 만원</span></li>" : "") +
        (diff > 0 && loanRate > 0 ? '<li><span class="k">순이익 (월)</span><span class="v" style="color:' + (net >= 0 ? "var(--ok)" : "var(--danger)") + '">' + (net >= 0 ? "+" : "") + fmtMan(net) + " 만원</span></li>" : "") +
        (diff > 0 && loanRate > 0 ? '<li><span class="k">순이익 (연)</span><span class="v">' + (net >= 0 ? "+" : "") + fmtMan(net * 12) + " 만원</span></li>" : "") +
        '<li><span class="k">법정 전환율 상한</span><span class="v">' + legal + " %</span></li>" +
      "</ul>" +
      '<div class="' + verdictClass + '">' + verdict + "</div>";

    var breakEven = rate;
    $("#resFoot").innerHTML =
      "손익분기 전환율 = 대출 금리 " + loanRate + "% (현재 전환율 " + breakEven + "%)<br>" +
      "계산은 원금 × 금리 ÷ 12의 단순 방식입니다. 실제 대출은 상환 방식·보증료에 따라 달라지며, 이 결과는 참고용입니다.";
  }

  function init() {
    ["#depNow", "#rentNow", "#depNew", "#rate", "#baseRate", "#loanRate"].forEach(function (s) {
      $(s).addEventListener("input", render);
      $(s).addEventListener("change", render);
    });
    $("#rentForm").addEventListener("submit", function (e) {
      e.preventDefault();
      render();
      $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
