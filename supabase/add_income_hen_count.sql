-- Přidá počet prodaných slepic k příjmům
alter table incomes add column if not exists hen_count integer;

-- Přejmenuje starý typ 'Prodej' na 'Prodej vajec'
update incomes set income_type = 'Prodej vajec' where income_type = 'Prodej';
