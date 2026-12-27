'use strict';
const reportStyle=`
.print71{--ok:#137758;--neg:#a3460b;--dot:white}.print71 .paper71{display:flex;gap:19px;align-items:center}.print71 .radar71{display:block;width:42%;flex:none;color:#193e47;margin:0}.print71 table{width:100%;font-variant-numeric:tabular-nums}.print71 tr{break-inside:avoid}.print71 .plus71{color:#137758}.print71 .minus71{color:#a3460b}@media screen and (max-width:650px){.print71 .paper71{display:block}.print71 .radar71{width:100%}}
.report,.report *{box-sizing:border-box}
.report{max-width:990px;margin:16px auto;padding:12px;color:#1b3a38;font:14px/1.65 "Segoe UI","Microsoft YaHei",sans-serif}
.report h1{font-size:24px;margin:6px 0}.report h2{font-size:17px;margin:7px 0}.report h3{margin:15px 0 6px}.report h4{font-size:13px;color:#1a665b;margin:10px 0 4px}.report p{margin:6px 0;font-size:13px;line-height:1.7;color:#425e58}.report small{color:#59756e}
.report>small{display:block;border-top:3px solid #20695b;padding-top:9px;letter-spacing:1px}
.report .panel{background:white;border-radius:8px;border:1px solid #d6e3db;margin:9px 0;padding:15px;break-inside:avoid}
.report .tri{display:block}.report .diag .row,.report .trial .row,.report .mixline{display:flex;align-items:center;justify-content:space-between;gap:10px}
.report .badge{background:#e5f0e9;color:#245744;font-size:12px;padding:3px 8px;border-radius:4px}.report .badge.alert{background:#fce8db;color:#a04e20}
.report .track{display:none}.report .range{display:flex;align-items:center;justify-content:space-between;padding:3px 0;font-size:13px;border-bottom:1px solid #e6ebe7}
.report .range .row{width:62%}.report .range small{font-size:12px}
.report .memo{white-space:pre-wrap;overflow-wrap:anywhere}
.report .fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.report .fields section{font-size:13px;line-height:1.6;padding:0;border:0}.report .mixPlot{display:grid;width:100%;grid-template-columns:1fr 1fr;gap:7px 20px}
.report .mixline{font:12px "Microsoft YaHei";pointer-events:none;width:100%;text-align:left;background:none;padding:4px;border:0}
.report .mixline span:first-child{width:60px}.report .mixline>div{flex:1}.report .mixline i,.report .mixline b{display:block;height:6px;background:#28796b}.report .mixline b{margin-top:2px;background:#b5c7c0}.report .mixline span:last-child,.report .mixline strong{width:43px;text-align:right}
.report table{width:100%;font-size:13px;border-collapse:collapse}.report th,.report td{border-bottom:1px solid #d8e4db;text-align:right;padding:5px 8px}.report th:first-child,.report td:first-child{text-align:left}.report th{background:#e6efea}
@media screen and (max-width:660px){.report .fields,.report .mixPlot{grid-template-columns:1fr}.report .range{display:block}.report .range .row{width:100%}.report table{font-size:11px}.report td,.report th{padding:4px 2px}.report{padding:2px}.report .diag .row{flex-wrap:wrap}}
@page{size:A4 portrait;margin:13mm 14mm}
@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}.report{margin:0;padding:0;font-size:9pt;line-height:1.42}.report .break{break-before:page}.report h1{font-size:18pt}.report h2{font-size:12pt;margin:3px 0}.report h3{font-size:11pt}.report h4{font-size:9pt;margin:5px 0 1px}.report p,.report .fields section,.report .range{font-size:9pt;line-height:1.45;margin:3px 0}.report .fields{margin:6px 0}.report .panel{margin:10px 0;padding:11px 13px}.report th,.report td{padding:5px;font-size:9pt}.report .range{padding:2px}.report .range small{font-size:8.5pt}.report7 th,.report7 td{padding:2.6px 5px}.report7 h2,.report7 h3{break-after:avoid}.report7 p{orphans:2;widows:2}}
`;
const styleNode=document.createElement('style');styleNode.textContent=reportStyle;document.head.append(styleNode);
