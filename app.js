// =====================
// データ管理
// =====================

// ローカルストレージからタスクを読み込む（ページを閉じても消えない）
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// タスクをローカルストレージに保存する
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// =====================
// タスクの操作
// =====================

// タスクを追加する
function addTask(text) {
  if (text.trim() === '') return;

  const newTask = {
    id: Date.now(),       // 一意なIDとして現在時刻を使う
    text: text.trim(),
    done: false
  };

  tasks.push(newTask);
  saveTasks();
  render();
}

// タスクの完了状態を切り替える
function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  saveTasks();
  render();
}

// タスクを削除する
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

// 完了済みタスクをすべて削除する
function clearDone() {
  tasks = tasks.filter(task => !task.done);
  saveTasks();
  render();
}

// =====================
// 画面の描画
// =====================

function render() {
  const taskList = document.getElementById('taskList');
  const summaryText = document.getElementById('summaryText');

  // フィルターに応じて表示するタスクを絞り込む
  const filteredTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.done;
    if (currentFilter === 'done') return task.done;
    return true;
  });

  // リストをクリアして再描画
  taskList.innerHTML = '';

  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<li class="empty-message">タスクがありません</li>';
  } else {
    filteredTasks.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.done ? ' done' : '');

      li.innerHTML = `
        <input type="checkbox" ${task.done ? 'checked' : ''} />
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="delete-btn" title="削除">🗑</button>
      `;

      // チェックボックスで完了切り替え
      li.querySelector('input').addEventListener('change', () => toggleTask(task.id));
      // 削除ボタン
      li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));

      taskList.appendChild(li);
    });
  }

  // 件数表示
  const doneCount = tasks.filter(t => t.done).length;
  const totalCount = tasks.length;
  summaryText.textContent = `${totalCount}件中 ${doneCount}件完了`;
}

// XSS対策：HTMLをエスケープする
function escapeHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

// =====================
// イベント設定
// =====================

// 追加ボタン
document.getElementById('addBtn').addEventListener('click', () => {
  const input = document.getElementById('taskInput');
  addTask(input.value);
  input.value = '';
});

// Enterキーでも追加できる
document.getElementById('taskInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const input = document.getElementById('taskInput');
    addTask(input.value);
    input.value = '';
  }
});

// フィルターボタン
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

// 完了済み削除ボタン
document.getElementById('clearDoneBtn').addEventListener('click', clearDone);

// =====================
// 初期表示
// =====================
render();
