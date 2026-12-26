/* Course colour themes for the voting pages: each course's pages follow its lecture-deck colours. */
(function () {
  var T = {
    laser:  {bg:'#140B0D', panel:'#1E1215', card:'#2B1A0E', line:'#3A2428', ink:'#F3ECE6', muted:'#BCA9A4', red:'#E0303A', gold:'#E8B04A', ok:'#3FB37F', ongold:'#3A2604', errink:'#F08A90', okink:'#9BE3C0', qrbg:'#F3ECE6'},
    optics: {bg:'#F3F6FB', panel:'#FFFFFF', card:'#FFF5EA', line:'#D3DAE5', ink:'#1B2B44', muted:'#5F6B7A', red:'#D9443A', gold:'#E07B1F', ok:'#2E9D6A', ongold:'#FFFFFF', errink:'#C0392B', okink:'#1F7A50', qrbg:'#FFFFFF'},
    phys1:  {bg:'#F5F7FA', panel:'#FFFFFF', card:'#FDF3E1', line:'#D9DEE8', ink:'#1A1D2B', muted:'#5B6072', red:'#C8322F', gold:'#C25E00', ok:'#2F855A', ongold:'#FFFFFF', errink:'#C8322F', okink:'#276749', qrbg:'#FFFFFF'},
    gp1:    {bg:'#FAF3E8', panel:'#FFFDF8', card:'#FFF6EC', line:'#E3CDAE', ink:'#3E2A1E', muted:'#7A6A5C', red:'#C0392B', gold:'#C2552D', ok:'#2E8B57', ongold:'#FFFFFF', errink:'#B03A2E', okink:'#1F6E43', qrbg:'#FFFFFF'},
    phys2:  {bg:'#0E1626', panel:'#16223A', card:'#2A2412', line:'#2B3A55', ink:'#F4F6FA', muted:'#B7C2D6', red:'#F87171', gold:'#F5B342', ok:'#4ADE80', ongold:'#0E1626', errink:'#FCA5A5', okink:'#86EFAC', qrbg:'#F4F6FA'},
    spec:   {bg:'#FBF8F1', panel:'#FFFFFF', card:'#FBF4E2', line:'#E6DFCF', ink:'#2B2926', muted:'#6B6457', red:'#C62828', gold:'#B8901F', ok:'#2E7D32', ongold:'#FFFFFF', errink:'#C62828', okink:'#1B5E20', qrbg:'#FFFFFF'},
    vib:    {bg:'#FBF5EE', panel:'#FFFFFF', card:'#FBEEE4', line:'#E8D9CB', ink:'#2B2420', muted:'#6E5F55', red:'#C0392B', gold:'#B5562B', ok:'#2E7D32', ongold:'#FFFFFF', errink:'#C0392B', okink:'#1B5E20', qrbg:'#FFFFFF'},
    ca1:    {bg:'#F3F7F6', panel:'#FFFFFF', card:'#E6F2EF', line:'#D3E2DE', ink:'#17302B', muted:'#5B6E69', red:'#C0392B', gold:'#0F7B6C', ok:'#2E7D32', ongold:'#FFFFFF', errink:'#C0392B', okink:'#1B5E20', qrbg:'#FFFFFF'},
    ca2:    {bg:'#F5F7FB', panel:'#FFFFFF', card:'#E7EEF8', line:'#D5DEEC', ink:'#1B2640', muted:'#5C6780', red:'#C0392B', gold:'#306EA8', ok:'#2E7D32', ongold:'#FFFFFF', errink:'#C0392B', okink:'#1B5E20', qrbg:'#FFFFFF'}
  };
  var m = location.pathname.match(/^\/vote\/([a-z0-9]+)\//);
  var t = T[m && m[1]] || T.laser, s = document.documentElement.style;
  for (var k in t) s.setProperty('--' + k, t[k]);
  var mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.setAttribute('content', t.bg);
  window.VOTE_THEME = t;
  window.VOTE_THEMES = T;
})();
