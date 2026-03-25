// Simple client-side login demo for a cute healty UI
(function(){
  const creds = [
    { username: 'admin', password: 'password123', display: '管理员' },
    { username: 'user', password: '123456', display: '用户' }
  ];

  const loginForm = document.getElementById('loginForm');
  const pwdInput = document.getElementById('password');
  const toggleBtn = document.getElementById('togglePwd');
  const remember = document.getElementById('remember');
  const toast = document.getElementById('toast');

  // show toast helper
  function showToast(msg, duration = 1800){
    toast.textContent = msg;
    toast.hidden = false;
    setTimeout(()=>{ toast.hidden = true; }, duration);
  }

  // password visibility toggle
  toggleBtn.addEventListener('click', ()=>{
    if(pwdInput.type === 'password'){
      pwdInput.type = 'text';
      toggleBtn.textContent = '🙈';
    } else {
      pwdInput.type = 'password';
      toggleBtn.textContent = '👁️';
    }
  });

  // prefill remembered user
  window.addEventListener('DOMContentLoaded', ()=>{
    const savedUser = localStorage.getItem('fm_username');
    if(savedUser){
      loginForm.username.value = savedUser;
      remember.checked = true;
    }
  });

  // login event
  loginForm.addEventListener('submit', (e)=>{
    e.preventDefault();
    const username = loginForm.username.value.trim();
    const password = loginForm.password.value;

    const match = creds.find(c => c.username === username && c.password === password);
    if(match){
      // remember user if requested
      if(remember.checked && username){
        localStorage.setItem('fm_username', username);
      } else {
        localStorage.removeItem('fm_username');
      }
      showToast('登录成功，进入系统...');
      // simulate redirection after short delay
      setTimeout(()=>{ window.location.href = 'app.html'; }, 900);
    } else {
      showToast('用户名或密码错误，请重试', 2000);
    }
  });
})();
