/* Xiaohongshu native save for Surge iOS.
 * Adjusts recognized save fields; no webpage or external parsing service.
 * See ../docs/xiaohongshu.md for device verification and limits.
 */
(function () {
  'use strict';
  var VERSION = '2.1.1';
  var STATUS_KEY = 'surge.xiaohongshu.save.status.v1';
  var VIDEO_KEY = 'surge.xiaohongshu.save.video.v1';
  var done = false;
  function finish(value) { if (!done) { done = true; $done(value || {}); } }
  function object(value) { return value && typeof value === 'object' && !Array.isArray(value); }
  function array(value) { return Array.isArray(value) ? value : []; }
  function read(key, fallback) { try { return JSON.parse($persistentStore.read(key) || 'null') || fallback; } catch (_) { return fallback; } }
  function write(key, value) { return $persistentStore.write(JSON.stringify(value), key); }
  function report(event) {
    event.time = Date.now(); event.version = VERSION;
    var status = read(STATUS_KEY, []); status.unshift(event);
    write(STATUS_KEY, status.slice(0, 10));
    console.log('[native-save] ' + JSON.stringify(event));
  }
  function status() {
    var events = read(STATUS_KEY, []);
    var lines = events.slice(0, 4).map(function (e) {
      return e.platform + ' ' + new Date(e.time).toLocaleTimeString() + '\n' + e.path + '\n' +
        (e.reason || ('作品=' + e.notes + '，权限字段=' + e.controls + '，实际修改=' + e.changes + '，下载地址=' + e.addresses)) +
        (e.sample && e.sample.length ? '\n字段：' + e.sample.join('；') : '');
    });
    var text = lines.length ? lines.join('\n\n') : '尚未命中 App 响应。请重新进入作品后再运行。若仍为空，检查 Surge 请求中的 MITM、脚本匹配和响应大小。';
    console.log('[native-save-status] ' + text);
    if (typeof $notification !== 'undefined') $notification.post('小红书保存诊断 ' + VERSION, '', text);
    finish();
  }
  function sourceUrl(value) {
    if (typeof value !== 'string' || /[\s<>"\\]/.test(value)) return '';
    var m = /^https?:\/\/([a-z0-9.-]+)(?=[/?#]|$)/i.exec(value);
    if (!m || !/(^|\.)(xhscdn\.com|xiaohongshu\.com)$/.test(m[1])) return '';
    if (/\/playwm\/|\/mps\/logo\/|watermark=1|tplv-dy-water|\.m3u8(?:\?|$)|\.mpd(?:\?|$)|mime_type=(?:video_dash|audio)/i.test(value)) return '';
    return value;
  }
  function bestXhs(note) {
    var v = note.video_info_v2 || note.video || {}, stream = (v.media && v.media.stream) || v.stream || {};
    var values = array(stream.h264).concat(array(stream.h265)).filter(function (x) { return sourceUrl(x.master_url || x.masterUrl); });
    values.sort(function (a, b) { return (b.width || 0) * (b.height || 0) - (a.width || 0) * (a.height || 0) || (b.avg_bitrate || b.videoBitrate || 0) - (a.avg_bitrate || a.videoBitrate || 0); });
    return values.length ? values[0].master_url || values[0].masterUrl : '';
  }
  try {
    if (typeof $request === 'undefined' || (typeof $script !== 'undefined' && $script.type === 'generic')) { status(); return; }
    var match = /^https?:\/\/([^/]+)(\/[^?]*)/.exec($request.url);
    var path = match ? match[2] : '';
    // Surge may expose an IP-literal URL while matching the rule through SNI/Host.
    // The API path identifies this platform even when the URL has no DNS name.
    if (!/^\/api\/sns\//.test(path)) { finish(); return; }
    var event = { platform: '小红书', path: path, httpStatus: $response.status, notes: 0, controls: 0, changes: 0, addresses: 0, sample: [] };
    if ($response.status < 200 || $response.status >= 300) { event.reason = 'HTTP 响应非成功状态'; report(event); finish(); return; }
    var root;
    try { root = JSON.parse($response.body); }
    catch (_) { event.reason = '响应不是可解析的 JSON；未改写'; report(event); finish(); return; }
    function set(o, key, value, label, create) {
      if (!object(o) || (!create && !(key in o))) return;
      event.controls++;
      if (event.sample.length < 8) event.sample.push((label || key) + ':' + JSON.stringify(o[key]) + '→' + JSON.stringify(value));
      if (o[key] !== value) { o[key] = value; event.changes++; }
    }
    var videos = read(VIDEO_KEY, []).filter(function (x) { return Date.now() - x.time < 3600000; });
    function patchXhs(n) {
      var id = n.note_id || n.noteId || n.id;
      if (!id || !(n.images_list || n.image_list || n.imageList || n.video || n.video_info_v2 || n.media_save_config || n.function_switch)) return;
      event.notes++;
      set(n.media_save_config, 'disable_save', false, 'media_save_config.disable_save', true);
      set(n.media_save_config, 'disable_watermark', true, 'media_save_config.disable_watermark', true);
      array(n.function_switch).forEach(function (s) {
        if (s && /^(image|video)_download$/.test(s.type)) set(s, 'enable', true, 'function_switch.' + s.type + '.enable', true);
      });
      var url = bestXhs(n);
      if (url) {
        videos = videos.filter(function (v) { return v.id !== String(id); });
        videos.unshift({ id: String(id), url: url, time: Date.now() });
      }
    }
    var stack = [root], visited = 0;
    while (stack.length && visited++ < 30000) {
      var value = stack.pop();
      if (!value || typeof value !== 'object') continue;
      if (!Array.isArray(value)) patchXhs(value);
      Object.keys(value).forEach(function (key) { if (value[key] && typeof value[key] === 'object') stack.push(value[key]); });
    }
    {
      write(VIDEO_KEY, videos.slice(0, 40));
      if (/\/note\/video\/save\/?$/.test(path) && object(root.data)) {
        var id = root.data.note_id;
        if (!id) { var idMatch = /[?&]note_id=([^&#]*)/.exec($request.url); if (idMatch) id = decodeURIComponent(idMatch[1]); }
        var cached = videos.find(function (v) { return v.id === String(id); });
        if (cached && typeof root.data.download_url === 'string') {
          root.data.download_url = cached.url; event.addresses++;
          if (root.data.disable) { delete root.data.disable; delete root.data.msg; root.data.status = 2; event.changes++; }
        }
      }
    }
    if (visited >= 30000) event.reason = '达到遍历上限；仅处理已识别字段';
    report(event);
    finish(event.changes || event.addresses ? { body: JSON.stringify(root) } : {});
  } catch (_) { console.log('[native-save] 脚本异常；已保留原响应'); finish(); }
})();
