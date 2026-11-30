alter table public.kd_catalog add column if not exists icon text, add column if not exists icon_color text;
alter table public.kd_catalog
 add constraint kd_catalog_icon_valid check (icon is null or (kind='subject' and icon in ('eye','binary','signature','keyboard','cpu','shield','code','workflow','media','mouse','scan','wrench','monitor','database','lock','folder','recycle','route','shapes','math','flask','atom','leaf','globe','history','language','book','palette','music','sport','chart','puzzle'))),
 add constraint kd_catalog_color_valid check (icon_color is null or (kind='subject' and icon_color in ('blue','violet','teal','sky','gold','green','orange','pink','slate')));
