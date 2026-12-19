
(function(){
  "use strict";

  /* ---------- 导航滚动状态 & 阅读进度 ---------- */
  var nav = document.getElementById("nav");
  var progress = document.getElementById("progress");
  var toTop = document.getElementById("toTop");
  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? (y / h) * 100 : 0;
    progress.style.width = p + "%";
    if(y > 30){ nav.classList.add("scrolled"); } else { nav.classList.remove("scrolled"); }
    if(y > 700){ toTop.classList.add("show"); } else { toTop.classList.remove("show"); }
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();
  toTop.addEventListener("click", function(){ window.scrollTo({top:0, behavior:"smooth"}); });

  /* ---------- 滚动入场动画 ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, {threshold:0.12, rootMargin:"0px 0px -40px 0px"});
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add("in"); });
  }

  /* ---------- 数字滚动 ---------- */
  var counters = document.querySelectorAll("[data-count]");
  var counted = false;
  function runCounters(){
    if(counted) return;
    counted = true;
    counters.forEach(function(el){
      var target = parseInt(el.getAttribute("data-count"), 10);
      var start = null, dur = 1200;
      function step(ts){
        if(!start) start = ts;
        var t = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if(t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  if("IntersectionObserver" in window){
    var statObs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.isIntersecting){ runCounters(); statObs.disconnect(); } });
    }, {threshold:0.3});
    var statBox = document.querySelector(".stats");
    if(statBox) statObs.observe(statBox);
  } else { runCounters(); }

  /* ---------- 主题切换 ---------- */
  var themeBtn = document.getElementById("themeBtn");
  var themeIcon = document.getElementById("themeIcon");
  function setTheme(light){
    document.body.classList.toggle("light", light);
    themeIcon.innerHTML = '<use href="' + (light ? "#i-moon" : "#i-sun") + '"/>';
    var meta = document.querySelector('meta[name="theme-color"]');
    if(meta) meta.setAttribute("content", light ? "#f2f7f4" : "#04090b");
    try{ localStorage.setItem("andvm-theme", light ? "light" : "dark"); }catch(err){}
  }
  var saved = null;
  try{ saved = localStorage.getItem("andvm-theme"); }catch(err){}
  setTheme(saved === "light");
  themeBtn.addEventListener("click", function(){
    setTheme(!document.body.classList.contains("light"));
  });

  /* ---------- Android 版本长廊 ---------- */
  var versions = [
    {v:"17", year:"2026 · 新一代", title:"Android 17：把「最新」装进旧手机", tag:"Android 17 · 最新尝鲜",
     desc:"即使主力机还停留在旧版本，也能在 AndVM 里直接运行 Android 17 的通用系统镜像。支持 AOSP、LineageOS、PixelOS 等通用 Android 语义 ROM，也可以导入本地 GSI 镜像，尝鲜不必换机。",
     specs:["AOSP","AndVM Lite","完整 GSI"], tags:["低版本手机可尝鲜","643 MB 轻量镜像","官方 ROM 市场"]},
    {v:"16", year:"2025 · 流畅与安全", title:"Android 16：成熟的通用 GSI 体验", tag:"Android 16 · 稳定实用",
     desc:"Android 16 的通用系统镜像已广泛适配 AOSP 与 LineageOS 等发行版，适合作为日常第二环境的稳定选择。AndVM 的 ROM 市场可直接下载对应 GSI，免去四处寻找适配包的麻烦。",
     specs:["AOSP","LineageOS","本地 ZIP"], tags:["稳定日常","多任务","兼容测试"]},
    {v:"15", year:"2024 · 个性体验", title:"Android 15：PixelOS / LineageOS 的主场", tag:"Android 15 · 个性之选",
     desc:"Android 15 拥有丰富的第三方 GSI 生态，PixelOS、LineageOS 等 ROM 带来更个性化的界面与功能。你可以在 AndVM 中并行安装多个不同 ROM 的虚拟机，随时切换体验。",
     specs:["PixelOS","LineageOS","AOSP"], tags:["第三方 ROM 丰富","个性化","虚拟机多开"]},
    {v:"14", year:"2023 · 原生质感", title:"Android 14：原生与定制的平衡点", tag:"Android 14 · 经典稳定",
     desc:"Android 14 的 GSI 兼容性成熟，应用适配度高，适合把老应用、测试工具放进独立环境运行。配合快照回退，装模块、调设置都更安心。",
     specs:["AOSP","LineageOS","GSI"], tags:["应用兼容","测试环境","快照兜底"]},
    {v:"13", year:"2022 · 权限更细", title:"Android 13：细粒度权限与通知控制", tag:"Android 13 · 轻快",
     desc:"Android 13 强化了通知与媒体权限管理，体积与资源占用也更友好。对配置较低的备用机来说，是轻量虚拟机的不错选择。",
     specs:["AOSP","LineageOS","轻量 GSI"], tags:["低占用","权限控制","备用机友好"]},
    {v:"12", year:"2021 · 流畅进化", title:"Android 12：Material You 与性能改进", tag:"Android 12 · 设计革新",
     desc:"Android 12 带来 Material You 设计语言与更流畅的渲染管线。在 AndVM 中还修复了 Android 12 调节音量时无法正常试听等细节问题，体验更完整。",
     specs:["AOSP","PixelOS","LineageOS"], tags:["Material You","视觉焕新","音量修复"]},
    {v:"11", year:"2020 · 隔离加强", title:"Android 11：承上启下的稳定版本", tag:"Android 11 · 稳定可靠",
     desc:"Android 11 是大量真机仍在使用的版本，也是 AndVM 宿主机的最低要求。把它装进虚拟机，可以作为兼容性测试的基准环境之一。",
     specs:["AOSP","LineageOS","GSI"], tags:["基准环境","兼容测试","成熟稳定"]},
    {v:"10", year:"2019 · 经典起点", title:"Android 10：轻装上阵的老朋友", tag:"Android 10 · 经典轻量",
     desc:"作为 AndVM 支持的最早版本，Android 10 的 GSI 体积极小，适合只需要一个简单沙箱、老应用或轻量挂机环境的用户。0.0.7 起也持续修复了 Android 10 的兼容性问题。",
     specs:["AOSP","轻量 GSI","本地 IMG"], tags:["体积小","老应用","轻量沙箱"]}
  ];
  var verBtns = document.getElementById("verBtns");
  var verImgs = [
    "https://media.doubao.com/space/api/box/stream/download/all_by_mount_point/RReMb0fMgoY8e9xoVDLcC62onze",
    "https://media.doubao.com/space/api/box/stream/download/all_by_mount_point/DgFjbiJuyoZDQaxzcuCcsjehnhb"
  ];
  versions.forEach(function(item, i){
    var b = document.createElement("button");
    b.className = "ver-btn" + (i === 0 ? " active" : "");
    b.type = "button";
    b.textContent = "Android " + item.v;
    b.setAttribute("role", "tab");
    b.addEventListener("click", function(){
      var all = verBtns.querySelectorAll(".ver-btn");
      for(var k=0;k<all.length;k++) all[k].classList.remove("active");
      b.classList.add("active");
      renderVer(i);
    });
    verBtns.appendChild(b);
  });
  function renderVer(i){
    var d = versions[i];
    document.getElementById("verNum").textContent = d.v;
    document.getElementById("verTag").textContent = d.tag;
    document.getElementById("verYear").textContent = d.year;
    document.getElementById("verTitle").textContent = d.title;
    document.getElementById("verDesc").textContent = d.desc;
    document.getElementById("verSpec1").textContent = d.specs[0];
    document.getElementById("verSpec2").textContent = d.specs[1];
    document.getElementById("verSpec3").textContent = d.specs[2];
    var tagsBox = document.getElementById("verTags");
    tagsBox.innerHTML = "";
    d.tags.forEach(function(t, idx){
      var s = document.createElement("span");
      s.className = "chip " + (idx === 0 ? "green" : idx === 1 ? "blue" : "purple");
      s.textContent = t;
      tagsBox.appendChild(s);
    });
    var img = document.getElementById("verImg");
    img.src = verImgs[i % 2];
    img.style.opacity = "0.2";
    setTimeout(function(){ img.style.opacity = "0.72"; }, 80);
  }
  renderVer(0);

  /* ---------- 快照演示 ---------- */
  var snapScreen = document.getElementById("snapScreen");
  var snapBar = document.getElementById("snapBar");
  var snapTime = document.getElementById("snapTime");
  var snapState = document.getElementById("snapState");
  var snapPlayIcon = document.getElementById("snapPlayIcon");
  var snapNewItem = document.getElementById("snapNewItem");
  var totalSec = 96;
  var cur = 12.0;      // 当前播放位置
  var snapshotAt = null;
  var playing = true;
  var rafId = null;
  var lastTs = null;

  function fmt(sec){
    var s = Math.max(0, Math.min(totalSec, sec));
    var m = Math.floor(s / 60);
    var r = Math.floor(s % 60);
    var t = Math.floor((s % 1) * 10);
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r + "." + t;
  }
  function paintSnap(){
    snapBar.style.width = (cur / totalSec * 100) + "%";
    snapTime.textContent = fmt(cur) + " / " + fmt(totalSec);
    snapScreen.classList.toggle("paused", !playing);
    if(playing){
      snapState.classList.remove("paused");
      snapState.querySelector("span").textContent = "运行中";
      snapPlayIcon.innerHTML = '<use href="#i-pause"/>';
    } else {
      snapState.classList.add("paused");
      snapState.querySelector("span").textContent = "已暂停";
      snapPlayIcon.innerHTML = '<use href="#i-play"/>';
    }
  }
  function tick(ts){
    if(!playing){ rafId = null; lastTs = null; return; }
    if(lastTs === null) lastTs = ts;
    var dt = (ts - lastTs) / 1000;
    lastTs = ts;
    cur += dt;
    if(cur >= totalSec){ cur = 0; }
    paintSnap();
    rafId = requestAnimationFrame(tick);
  }
  function playSnap(){
    playing = true;
    paintSnap();
    if(rafId === null){ lastTs = null; rafId = requestAnimationFrame(tick); }
  }
  function pauseSnap(){
    playing = false;
    paintSnap();
  }
  document.getElementById("snapPlayBtn").addEventListener("click", function(){
    if(playing) pauseSnap(); else playSnap();
  });
  document.getElementById("snapSaveBtn").addEventListener("click", function(){
    pauseSnap();
    snapshotAt = cur;
    snapNewItem.classList.add("active");
    snapNewItem.innerHTML = '<svg class="icon" style="width:13px;height:13px"><use href="#i-snapshot"/></svg>运行现场快照 · ' + fmt(snapshotAt).slice(0,5);
  });
  document.getElementById("snapResumeBtn").addEventListener("click", function(){
    playSnap();
  });
  document.getElementById("snapRestoreBtn").addEventListener("click", function(){
    if(snapshotAt === null){ snapshotAt = 12.0; snapNewItem.classList.add("active"); }
    cur = snapshotAt;
    pauseSnap();
    paintSnap();
  });
  paintSnap();
  playSnap();

  /* ---------- 九项设备映射 ---------- */
  var deviceData = [
    {name:"摄像头", icon:"i-camera", init:"virtual"},
    {name:"麦克风", icon:"i-mic", init:"virtual"},
    {name:"GPS 位置", icon:"i-pin", init:"virtual"},
    {name:"Wi-Fi", icon:"i-wifi", init:"virtual"},
    {name:"蓝牙", icon:"i-bluetooth", init:"virtual"},
    {name:"基站", icon:"i-signal", init:"virtual"},
    {name:"传感器", icon:"i-sensor", init:"host"},
    {name:"震动", icon:"i-vibrate", init:"host"},
    {name:"电量与电池", icon:"i-battery", init:"host"}
  ];
  var stateText = {host:"宿主真实", virtual:"虚拟数据", off:"按项禁用"};
  var stateCycle = {host:"virtual", virtual:"off", off:"host"};
  var mapGrid = document.getElementById("mapGrid");
  deviceData.forEach(function(d){
    var el = document.createElement("button");
    el.type = "button";
    el.className = "map-item";
    el.setAttribute("data-state", d.init);
    el.setAttribute("data-name", d.name);
    el.innerHTML = '<svg class="icon"><use href="#' + d.icon + '"/></svg><span class="m-name">' + d.name + '</span><span class="m-state">' + stateText[d.init] + '</span>';
    el.addEventListener("click", function(){
      var next = stateCycle[el.getAttribute("data-state")];
      el.setAttribute("data-state", next);
      el.querySelector(".m-state").textContent = stateText[next];
    });
    mapGrid.appendChild(el);
  });
  document.getElementById("mapReset").addEventListener("click", function(){
    var items = mapGrid.querySelectorAll(".map-item");
    items.forEach(function(el, idx){
      var init = deviceData[idx].init;
      el.setAttribute("data-state", init);
      el.querySelector(".m-state").textContent = stateText[init];
    });
  });

  /* ---------- ADB 终端打字机 ---------- */
  var termBody = document.getElementById("termBody");
  var adbLines = [
    {t:'<span class="c-dim"># 在 AndVM 虚拟机中开启 ADB，查看界面显示的地址与端口</span>', delay:300},
    {t:'<span class="c-green">$</span> adb connect 192.168.1.23:5555', delay:900},
    {t:'<span class="c-dim">connected to 192.168.1.23:5555</span>', delay:700},
    {t:'<span class="c-green">$</span> adb devices', delay:700},
    {t:'List of devices attached', delay:400},
    {t:'192.168.1.23:5555\t<span class="c-green">device</span>', delay:700},
    {t:'<span class="c-green">$</span> adb install app-debug.apk', delay:800},
    {t:'Performing Streamed Install', delay:500},
    {t:'<span class="c-blue">Success</span>', delay:700},
    {t:'<span class="c-green">$</span> adb logcat -c &amp;&amp; adb logcat | grep AndVM', delay:900},
    {t:'<span class="c-dim"># 安装、传文件、抓日志，和连接真机一样顺手</span>', delay:600},
    {t:'<span class="c-green">$</span> <span class="term-cursor"></span>', delay:0}
  ];
  var adbStarted = false;
  function typeLine(idx, currentHtml){
    if(idx >= adbLines.length) return;
    var line = adbLines[idx];
    var tmp = document.createElement("div");
    tmp.innerHTML = line.t;
    var plain = tmp.textContent;
    var pos = 0;
    var html = line.t;
    // 逐字显示：使用临时缓冲累积纯文本，再在最后补全带颜色的 HTML
    var buffer = document.createElement("span");
    termBody.appendChild(buffer);
    var timer = setInterval(function(){
      pos += 1;
      if(pos >= plain.length){
        clearInterval(timer);
        buffer.innerHTML = html;
        termBody.appendChild(document.createElement("br"));
        termBody.scrollTop = termBody.scrollHeight;
        setTimeout(function(){ typeLine(idx + 1); }, 260);
      } else {
        buffer.textContent = plain.slice(0, pos);
      }
      termBody.scrollTop = termBody.scrollHeight;
    }, Math.max(18, Math.min(46, 700 / Math.max(plain.length, 1))));
  }
  if("IntersectionObserver" in window){
    var termObs = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting && !adbStarted){ adbStarted = true; typeLine(0); termObs.disconnect(); }
      });
    }, {threshold:0.25});
    termObs.observe(document.getElementById("demoAdb"));
  } else { adbStarted = true; typeLine(0); }

  /* ---------- Recovery 标签页 ---------- */
  var flashTexts = {
    ota:"进入 Recovery → 选择完整 OTA 包 → 检查兼容性 → 刷入 → 重启生效。刷之前记得存一份快照，翻车也能一键回头。",
    root:"在 Recovery 中刷入第三方 Magisk APK，安装成功后重启虚拟机即可看到 Magisk。Root 只在虚拟机内生效，真机保持干净；实测 APatch 暂不支持。",
    patch:"支持刷入与虚拟机系统兼容的系统补丁，补全或修复系统行为。建议逐项刷入并观察稳定性，出问题就从快照恢复。",
    comp:"可安装兼容的第三方组件，扩展虚拟机能力。组件是否可用取决于与当前 ROM 的兼容性，刷前先检查版本。"
  };
  var flashTabs = document.getElementById("flashTabs");
  var flashPanel = document.getElementById("flashPanel");
  flashTabs.addEventListener("click", function(ev){
    var btn = ev.target.closest(".tab");
    if(!btn) return;
    var all = flashTabs.querySelectorAll(".tab");
    for(var i=0;i<all.length;i++) all[i].classList.remove("active");
    btn.classList.add("active");
    flashPanel.style.opacity = "0";
    var key = btn.getAttribute("data-tab");
    setTimeout(function(){
      flashPanel.textContent = flashTexts[key] || "";
      flashPanel.style.opacity = "1";
    }, 150);
  });

  /* ---------- FAQ 手风琴 ---------- */
  var faqList = document.getElementById("faqList");
  function setFaqHeight(item){
    var a = item.querySelector(".faq-a");
    if(item.classList.contains("open")){
      a.style.maxHeight = a.scrollHeight + "px";
    } else {
      a.style.maxHeight = "0px";
    }
  }
  var faqItems = faqList.querySelectorAll(".faq-item");
  faqItems.forEach(function(item){
    setFaqHeight(item);
    item.querySelector(".faq-q").addEventListener("click", function(){
      var isOpen = item.classList.contains("open");
      faqItems.forEach(function(other){
        other.classList.remove("open");
        setFaqHeight(other);
      });
      if(!isOpen){
        item.classList.add("open");
        setFaqHeight(item);
      }
    });
  });
  window.addEventListener("resize", function(){
    faqItems.forEach(function(item){ if(item.classList.contains("open")) setFaqHeight(item); });
  });

  /* ---------- 复制群号 ---------- */
  var copyBtn = document.getElementById("copyQqBtn");
  copyBtn.addEventListener("click", function(){
    var text = "1140105012";
    function done(){
      copyBtn.textContent = "已复制群号 ✓";
      setTimeout(function(){ copyBtn.textContent = "复制群号"; }, 1800);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done).catch(function(){ fallbackCopy(text, done); });
    } else { fallbackCopy(text, done); }
  });
  function fallbackCopy(text, cb){
    try{
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      cb();
    }catch(err){ copyBtn.textContent = "请手动搜索群号"; }
  }

  /* ---------- 平滑滚动（兼容不支持 scroll-behavior 的浏览器） ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener("click", function(ev){
      var id = a.getAttribute("href");
      if(id === "#" || id.length < 2) return;
      var target = document.querySelector(id);
      if(!target) return;
      ev.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 76;
      window.scrollTo({top: top, behavior:"smooth"});
    });
  });

})();
