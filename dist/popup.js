document.getElementById('clearNotes').addEventListener('click', () => {
  if (confirm('确定要清空当前页面的所有笔记吗？')) {
    const key = 'danmu_notes_' + window.location.href;
    chrome.storage.local.remove([key], () => {
      alert('笔记已清空！');
      window.close();
    });
  }
});