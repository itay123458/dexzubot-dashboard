(() => {
  const form = document.getElementById('launcher-tiers-form');
  if (!form) return;
  const enabled = document.getElementById('launcher-tiers-enabled');
  const premium = document.getElementById('launcher-premium-role');
  const kingdom = document.getElementById('launcher-kingdom-role');
  const dev = document.getElementById('launcher-dev-role');
  const status = document.getElementById('launcher-tiers-status');
  let loadedWorkspace = null;
  let loading = false;

  function message(value, error = false) {
    status.textContent = value;
    status.dataset.error = String(error);
  }
  function setOptions(select, roles, selected) {
    select.replaceChildren(new Option('No role', ''), ...roles.map(role => new Option(role.name, role.id)));
    select.value = selected || '';
  }
  async function load() {
    const workspace = dashboardWorkspace;
    if (workspace === 'invalid' || loading || loadedWorkspace === workspace) return;
    loading = true;
    form.querySelector('fieldset').disabled = true;
    message('Loading tier settings…');
    try {
      const response = await fetch(dashboardApiUrl('launcher-tiers'), { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load launcher tiers.');
      enabled.checked = data.settings.enabled;
      setOptions(premium, data.roles, data.settings.premiumRoleId);
      setOptions(kingdom, data.roles, data.settings.kingdomRoleId);
      setOptions(dev, data.roles, data.settings.devRoleId);
      loadedWorkspace = workspace;
      form.querySelector('fieldset').disabled = false;
      setDirty('operations', false, 'launcher-tiers');
      message('Current server settings loaded.');
    } catch (error) { message(error.message, true); }
    finally { loading = false; }
  }
  form.addEventListener('change', () => setDirty('operations', true, 'launcher-tiers'));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const roles = [premium.value, kingdom.value, dev.value].filter(Boolean);
    if (new Set(roles).size !== roles.length) return message('Choose different roles for Premium, Kingdom and Dev.', true);
    form.querySelector('fieldset').disabled = true;
    message('Saving tier settings…');
    try {
      const response = await fetch(dashboardApiUrl('launcher-tiers'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: enabled.checked, premiumRoleId: premium.value || null, kingdomRoleId: kingdom.value || null, devRoleId: dev.value || null }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save launcher tiers.');
      setDirty('operations', false, 'launcher-tiers');
      message('Launcher tiers saved.');
    } catch (error) { message(error.message, true); }
    finally { form.querySelector('fieldset').disabled = false; }
  });
  void load();
})();
