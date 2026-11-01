// Plugin payment gateways arrive in a sibling `plugin_gateways` key of the payment-settings response; folding them into the `data` rows lets every screen that already stores `res.data` see them
export const mergePluginGateways = (response) => {
  const plugins = Array.isArray(response?.plugin_gateways) ? response.plugin_gateways : [];
  if (plugins.length === 0 || !Array.isArray(response?.data)) return response;

  const data = response.data.map((row) => ({ ...row }));
  plugins.forEach((plugin) => {
    const meta = { slug: plugin.slug, name: plugin.name, logo: plugin.logo ?? null, is_active: plugin.is_active };
    const row = data.find((item) => item.type === plugin.status_key);
    if (row) {
      row.plugin = meta;
    } else {
      data.push({ type: plugin.status_key, data: plugin.is_active ? "1" : "0", plugin: meta });
    }
  });
  return { ...response, data };
};

// The gateways to render as extra payment options; a switched-off or lapsed plugin never shows
export const getActivePluginGateways = (rows) =>
  (rows || []).filter((row) => row?.plugin && String(row.data) === "1" && row.plugin.is_active !== false).map((row) => row.plugin);
