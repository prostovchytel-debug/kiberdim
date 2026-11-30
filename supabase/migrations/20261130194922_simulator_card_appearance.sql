alter table public.kd_simulators
 add column if not exists icon text,
 add column if not exists icon_color text,
 add column if not exists thumbnail text;
alter table public.kd_simulators
 add constraint kd_simulators_icon_valid check (icon is null or icon in ('eye','binary','signature','keyboard','cpu','shield','code','workflow','media','mouse','scan','wrench','monitor','database','lock','folder','recycle','route','shapes','math','flask','atom','leaf','globe','history','language','book','palette','music','sport','chart','puzzle')),
 add constraint kd_simulators_color_valid check (icon_color is null or icon_color in ('blue','violet','teal','sky','gold','green','orange','pink','slate')),
 add constraint kd_simulators_thumbnail_valid check (thumbnail is null or (length(thumbnail)<=120000 and thumbnail ~ '^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$'));
