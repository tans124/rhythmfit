// Fix syntax error from previous block - this wraps up the app
// Override navTo for workout tabs (needs re-init on each visit)
const _origNavTo = navTo;
window.navTo = function(page){
  _origNavTo(page);
};

// Wire up the edit exercise prefs button on profile page
document.addEventListener('DOMContentLoaded', ()=>{
  const btn = document.querySelector('[onclick="openModal(\'edit-exercise-prefs-modal\')"]');
  if(btn) btn.setAttribute('onclick',"openModal_editExercisePrefs()");
});

// ══════════════════════════════════════════════════════
// APP BOOTSTRAP
// ══════════════════════════════════════════════════════
(function bootstrap(){
  document.getElementById('auth-screen').style.display = 'block';
  document.getElementById('onboarding-screen').style.display = 'none';
  document.getElementById('app-screen').style.display = 'none';
})();