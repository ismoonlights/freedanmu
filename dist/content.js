// ========== 可自定义配置项 ==========
const DANMU_SPEED = 150; // 弹幕滚动速度：像素/秒
const DANMU_TRACK_HEIGHT = 40; // 单条弹幕轨道高度
const DANMU_TOP_MARGIN = 20; // 弹幕距离顶部的边距
const DANMU_COLORS = [ // B站常用弹幕颜色池
  '#ffffff', '#ff0000', '#ff6600', '#ffcc00',
  '#00ff00', '#00ccff', '#0000ff', '#9933ff'
];
const MAX_DANMU_PER_SECOND = 5; // 每秒最大弹幕数量，防止刷屏
const TOP_DANMU_DURATION = 3000; // 顶部弹幕显示时长（毫秒）
// ====================================

// 获取当前页面URL作为存储键
function getPageKey() {
  return 'danmu_' + window.location.href;
}

// 保存弹幕到存储
function saveDanmu(text, type, color) {
  const key = getPageKey();
  const danmuData = {
    text: text,
    type: type,
    color: color,
    timestamp: Date.now()
  };

  chrome.storage.local.get([key], (result) => {
    const danmus = result[key] || [];
    danmus.push(danmuData);
    // 限制每个页面最多保存100条弹幕
    if (danmus.length > 100) {
      danmus.shift();
    }
    chrome.storage.local.set({ [key]: danmus });
  });
}

// 加载并显示保存的弹幕
function loadSavedDanmu() {
  const key = getPageKey();
  chrome.storage.local.get([key], (result) => {
    const danmus = result[key] || [];
    console.log('加载保存的弹幕:', danmus.length, '条');
    // 延迟显示，避免与初始化弹幕冲突
    setTimeout(() => {
      danmus.forEach((danmu, index) => {
        setTimeout(() => {
          createDanmu(danmu.text, danmu.type, danmu.color);
        }, index * 500); // 每条弹幕间隔500ms显示
      });
    }, 1000);
  });
}

// 清除当前页面的弹幕
function clearSavedDanmu() {
  const key = getPageKey();
  chrome.storage.local.remove([key], () => {
    console.log('已清除当前页面的弹幕');
  });
}

// 弹幕队列和频率控制
let danmuQueue = [];
let lastSendTime = 0;

// 弹幕轨道管理器：保证单行不重叠
const trackManager = {
  tracks: [], // 存储每条轨道的状态
  init() {
    // 初始化轨道：根据屏幕高度计算能放多少条轨道
    const trackCount = Math.floor(
      (window.innerHeight - DANMU_TOP_MARGIN * 2) / DANMU_TRACK_HEIGHT
    );
    this.tracks = new Array(trackCount).fill(null).map(() => ({
      endTime: 0 // 该轨道上一条弹幕的预计结束时间
    }));
  },
  // 获取一条可用的轨道
  getAvailableTrack() {
    const now = Date.now();
    // 遍历所有轨道，找一条已经空闲的
    for (let i = 0; i < this.tracks.length; i++) {
      if (this.tracks[i].endTime <= now) {
        return i;
      }
    }
    // 如果没有空闲轨道，返回-1表示需要等待
    return -1;
  },
  // 更新轨道状态
  updateTrack(trackIndex, endTime) {
    this.tracks[trackIndex].endTime = endTime;
  }
};

// 顶部弹幕管理器
const topDanmuManager = {
  topDanmus: [],
  maxTopDanmus: 3, // 最大顶部弹幕数量
  addTopDanmu(text, color) {
    if (this.topDanmus.length >= this.maxTopDanmus) {
      // 移除最早的顶部弹幕
      const oldest = this.topDanmus.shift();
      if (oldest.element) oldest.element.remove();
    }
    const danmu = this.createTopDanmu(text, color);
    this.topDanmus.push(danmu);
  },
  createTopDanmu(text, color) {
    const danmu = document.createElement('div');
    danmu.className = 'danmu-item top-danmu';
    danmu.textContent = text;
    const selectedColor = color || getRandomColor();
    danmu.style.setProperty('color', selectedColor, 'important'); // 强制设置颜色
    danmu.style.top = `${DANMU_TOP_MARGIN + this.topDanmus.length * DANMU_TRACK_HEIGHT}px`;
    danmu.style.left = '50%';
    danmu.style.transform = 'translateX(-50%)';
    danmu.style.zIndex = '2147483648'; // 确保最高层级
    document.body.appendChild(danmu);
    console.log('创建顶部弹幕:', text, '颜色:', selectedColor, '位置:', danmu.style.top);
    setTimeout(() => {
      console.log('顶部弹幕消失:', text);
      danmu.remove();
      this.topDanmus = this.topDanmus.filter(d => d !== danmu);
    }, TOP_DANMU_DURATION);
    return { element: danmu, text, color };
  }
};

// 随机颜色生成器
function getRandomColor() {
  return DANMU_COLORS[Math.floor(Math.random() * DANMU_COLORS.length)];
}

// 发送弹幕（带频率控制）
function sendDanmu(text, type = 'scroll', color = null) {
  console.log('发送弹幕:', text, type, color);
  const now = Date.now();
  if (now - lastSendTime < 1000 / MAX_DANMU_PER_SECOND) {
    // 频率过高，加入队列
    console.log('频率过高，加入队列');
    danmuQueue.push({ text, type, color });
    return;
  }
  lastSendTime = now;
  // 保存弹幕到存储
  saveDanmu(text, type, color);
  createDanmu(text, type, color);
}

// 处理队列
function processQueue() {
  if (danmuQueue.length > 0 && trackManager.getAvailableTrack() !== -1) {
    const danmu = danmuQueue.shift();
    createDanmu(danmu.text, danmu.type, danmu.color);
  }
}
setInterval(processQueue, 200); // 每200ms处理一次队列

// 创建单条弹幕
function createDanmu(text, type = 'scroll', color = null) {
  console.log('创建弹幕:', text, type, color);
  if (type === 'top') {
    topDanmuManager.addTopDanmu(text, color);
    return;
  }

  // 检查是否有可用轨道
  let trackIndex = trackManager.getAvailableTrack();
  console.log('可用轨道:', trackIndex);
  if (trackIndex === -1) {
    // 没有可用轨道，加入队列等待
    console.log('加入队列');
    danmuQueue.push({ text, type, color });
    return;
  }

  // 滚动弹幕
  // 1. 创建DOM元素
  const danmu = document.createElement('div');
  danmu.className = 'danmu-item';
  danmu.textContent = text;
  const selectedColor = color || getRandomColor();
  danmu.style.setProperty('color', selectedColor, 'important'); // 强制设置颜色
  console.log('设置弹幕颜色:', selectedColor);

  // 2. 先加入DOM获取真实宽度
  document.body.appendChild(danmu);
  const danmuWidth = danmu.offsetWidth;
  const screenWidth = window.innerWidth;

  console.log('弹幕宽度:', danmuWidth, '屏幕宽度:', screenWidth);

  // 3. 重新检查轨道（因为获取宽度可能耗时）
  trackIndex = trackManager.getAvailableTrack();
  if (trackIndex === -1) {
    console.log('重新检查轨道满，移除并加入队列');
    danmu.remove();
    danmuQueue.push({ text, type, color });
    return;
  }

  const topPosition = DANMU_TOP_MARGIN + trackIndex * DANMU_TRACK_HEIGHT;

  // 4. 计算滚动参数
  const totalScrollDistance = screenWidth + danmuWidth;
  const animationDuration = totalScrollDistance / DANMU_SPEED;
  const estimatedEndTime = Date.now() + animationDuration * 1000;

  console.log('动画时间:', animationDuration, '秒');

  // 5. 设置样式和动画
  danmu.style.top = `${topPosition}px`;
  danmu.style.transform = `translateX(${screenWidth}px)`;
  danmu.style.setProperty('--scroll-distance', `-${totalScrollDistance}px`);
  danmu.style.animation = `danmu-scroll ${animationDuration}s linear forwards`;

  // 6. 更新轨道状态
  trackManager.updateTrack(trackIndex, estimatedEndTime);

  // 7. 监听动画结束自动移除
  danmu.addEventListener('animationend', () => {
    console.log('弹幕动画结束，移除');
    danmu.remove();
  }, { once: true });
}

// 创建输入框UI
function createInputUI() {
  console.log('创建输入UI');
  const container = document.createElement('div');
  container.className = 'danmu-input-container';
  container.id = 'danmu-input-container'; // 添加ID方便调试

  // 添加清除按钮
  const clearBtn = document.createElement('button');
  clearBtn.className = 'danmu-clear-btn';
  clearBtn.textContent = '清除弹幕';
  clearBtn.addEventListener('click', () => {
    if (confirm('确定要清除当前页面的所有保存弹幕吗？')) {
      clearSavedDanmu();
      alert('弹幕已清除，刷新页面后生效');
    }
  });

  // 添加一个测试按钮
  const testBtn = document.createElement('button');
  testBtn.className = 'danmu-test-btn';
  testBtn.textContent = '测试弹幕';
  testBtn.addEventListener('click', () => {
    console.log('点击测试按钮');
    sendDanmu('测试弹幕 ' + Date.now(), 'scroll');
  });

  const input = document.createElement('input');
  input.className = 'danmu-input';
  input.placeholder = '输入弹幕内容，按回车或点击发送';
  input.id = 'danmu-input'; // 添加ID

  const typeSelect = document.createElement('select');
  typeSelect.className = 'danmu-type-select';
  typeSelect.id = 'danmu-type-select'; // 添加ID
  typeSelect.innerHTML = `
    <option value="scroll">滚动</option>
    <option value="top">顶部</option>
  `;

  const colorSelect = document.createElement('select');
  colorSelect.className = 'danmu-color-select';
  colorSelect.id = 'danmu-color-select'; // 添加ID
  
  // 添加默认选项
  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = '随机';
  colorSelect.appendChild(defaultOption);
  
  // 颜色名称映射
  const colorNames = {
    '#ffffff': '白色',
    '#ff0000': '红色', 
    '#ff6600': '橙色',
    '#ffcc00': '黄色',
    '#00ff00': '绿色',
    '#00ccff': '青色',
    '#0000ff': '蓝色',
    '#9933ff': '紫色'
  };
  
  DANMU_COLORS.forEach(color => {
    const option = document.createElement('option');
    option.value = color;
    option.textContent = colorNames[color] || color;
    option.style.color = color;
    option.style.backgroundColor = '#000';
    colorSelect.appendChild(option);
  });

  const sendBtn = document.createElement('button');
  sendBtn.className = 'danmu-send-btn';
  sendBtn.textContent = '发送';
  sendBtn.id = 'danmu-send-btn'; // 添加ID

  // 发送逻辑
  function sendDanmuFromInput() {
    const text = input.value.trim();
    if (text) {
      const type = typeSelect.value;
      const color = colorSelect.value;
      console.log('从输入框发送:', text, type, color);
      sendDanmu(text, type, color);
      input.value = '';
      input.focus();
    }
  }

  // 点击按钮发送
  sendBtn.addEventListener('click', sendDanmuFromInput);
  // 回车发送
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendDanmuFromInput();
  });

  container.appendChild(clearBtn);
  container.appendChild(testBtn);
  container.appendChild(input);
  container.appendChild(typeSelect);
  container.appendChild(colorSelect);
  container.appendChild(sendBtn);
  document.body.appendChild(container);
  console.log('输入UI已添加到页面，元素ID:', container.id);
}

// 页面加载完成后初始化
window.addEventListener('load', () => {
  console.log('弹幕扩展已加载，速度:', DANMU_SPEED);
  trackManager.init(); // 初始化轨道
  createInputUI(); // 创建输入框

  // 加载并显示保存的弹幕
  loadSavedDanmu();

  // 测试：自动发送几条演示弹幕（注释掉，避免重复）
  // setTimeout(() => {
  //   sendDanmu('欢迎使用弹记！', 'scroll');
  //   sendDanmu('鼠标悬停可以暂停弹幕', 'scroll');
  //   sendDanmu('弹幕单行滚动不重叠', 'scroll');
  //   sendDanmu('超出屏幕自动移除', 'scroll');
  //   sendDanmu('顶部弹幕测试', 'top');
  // }, 500);
});

// 窗口大小改变时重新初始化轨道
window.addEventListener('resize', () => {
  trackManager.init();
});