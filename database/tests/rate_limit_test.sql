\pset format unaligned
\pset tuples_only on
set role anon;
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9123456780','Aa');
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9123456780','Bb');
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9123456780','Cc');
\echo -- 4th for same phone within 15 min (expect rate_limited):
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9123456780','Dd');
\echo -- different phone still fine (expect INSERT 0 1):
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9123456781','Dd');
reset role;
select 'stored name trimmed:', '['||full_name||']' from public.booking_enquiries where phone='9876543210';
select 'total rows', count(*) from public.booking_enquiries;
