/* Operator-owned PUBLIC configuration. Never put a service-role key here.
   The family link opts this browser into the pilot. Membership is enforced
   by Supabase, never by the URL or a browser preference. */
function stockedPilotEnabled() {
  if (typeof location === 'undefined') return false;
  const account = location.pathname.endsWith('/account.html');
  // This route only offers returning members a sign-in. Remember it after
  // the server confirms the account belongs to a household.
  if (account && new URLSearchParams(location.search).get('open')==='shared') return true;
  const optedIn = account && (new URLSearchParams(location.search).get('pilot') === 'family'
    || /^#invite=[a-f0-9]{64}$/.test(location.hash));
  try {
    if (optedIn) localStorage.setItem('stocked-family-pilot', 'yes');
    return optedIn || localStorage.getItem('stocked-family-pilot') === 'yes';
  } catch (_) { return false; }
}
window.STOCKED_CLOUD_CONFIG = Object.freeze({
  enabled: stockedPilotEnabled(),
  accountDeletion: true,
  supabaseUrl: 'https://qeqgxuubasxvpdvmvvda.supabase.co',
  publishableKey: 'sb_publishable_Mi13bdiCZRDwuh2vQFLhfg_SGPGnBKN',
});
