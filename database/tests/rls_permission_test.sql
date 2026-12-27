\set ON_ERROR_STOP off
\pset format unaligned
\pset tuples_only on
insert into auth.users(id,email) values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa','admin@t.com'),('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb','user@t.com');
-- bootstrap admin exactly as bootstrap_first_admin.sql does (as postgres)
insert into public.admin_users(user_id) select id from auth.users where lower(email)=lower('admin@t.com');

\echo === ANON (visitor) ===
set role anon; select set_config('request.jwt.claim.sub','',false);
\echo -- anon insert valid booking (expect INSERT 0 1):
insert into public.booking_enquiries(full_name,phone,location) values ('  Ravi Kumar ','9876543210','Kondapur');
\echo -- anon insert with forged status (expect permission denied):
insert into public.booking_enquiries(full_name,phone,location,status) values ('Ravi','9876543211','Kondapur','Completed');
\echo -- anon insert with forged created_at / id (expect permission denied):
insert into public.booking_enquiries(full_name,phone,location,created_at) values ('Ravi','9876543212','Kondapur','2000-01-01');
\echo -- anon invalid phone (expect check violation):
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','12345','Kondapur');
\echo -- anon +91 formatted phone (expect check violation, app must normalise):
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','+919876543210','Kondapur');
\echo -- anon empty name (expect check violation):
insert into public.booking_enquiries(full_name,phone,location) values (' ','9876543213','Kondapur');
\echo -- anon SELECT bookings (expect permission denied):
select * from public.booking_enquiries;
\echo -- anon UPDATE bookings (expect permission denied):
update public.booking_enquiries set status='Completed';
\echo -- anon DELETE bookings (expect permission denied):
delete from public.booking_enquiries;
\echo -- rate limit: 3 more for same phone then the 4th blocked (expect 2 OK then rate_limited):
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9876543210','A');
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9876543210','B');
insert into public.booking_enquiries(full_name,phone,location) values ('Ravi','9876543210','C');
\echo -- anon SELECT advisor_profiles (expect permission denied):
select * from public.advisor_profiles;
\echo -- anon SELECT admin_users (expect permission denied):
select * from public.admin_users;
\echo -- anon INSERT admin_users (expect permission denied):
insert into public.admin_users(user_id) values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
\echo -- anon SELECT old profiles (expect permission denied or 0 rows):
select count(*) from public.profiles;
\echo -- anon reads public view (columns exposed, expect only id,name,role,photo_url,links):
select column_name from information_schema.columns where table_name='advisors' and table_schema='public' order by ordinal_position;
select count(*) as published_visible from public.advisors;
\echo -- anon is_admin (expect f):
select public.is_admin();
\echo -- anon storage insert (expect RLS violation):
insert into storage.objects(bucket_id,name) values ('avatars','advisors/x/a.jpg');
reset role;

\echo === SIGNED-IN NON-ADMIN ===
set role authenticated; select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',false);
\echo -- is_admin (expect f):
select public.is_admin();
\echo -- self-promote: insert into admin_users (expect permission denied):
insert into public.admin_users(user_id) values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
\echo -- read admin_users (expect permission denied):
select * from public.admin_users;
\echo -- read bookings (expect 0 rows):
select count(*) from public.booking_enquiries;
\echo -- update bookings (expect UPDATE 0):
update public.booking_enquiries set status='Contacted';
\echo -- delete bookings (expect DELETE 0):
delete from public.booking_enquiries;
\echo -- read advisor_profiles drafts (expect 0 rows):
select count(*) from public.advisor_profiles;
\echo -- insert advisor (expect RLS violation):
insert into public.advisor_profiles(full_name,role_title,is_published) values ('Evil Eve','Advisor',true);
\echo -- update advisor (expect UPDATE 0):
update public.advisor_profiles set full_name='Hacked';
\echo -- delete advisor (expect DELETE 0):
delete from public.advisor_profiles;
\echo -- storage insert (expect RLS violation):
insert into storage.objects(bucket_id,name) values ('avatars','advisors/x/a.jpg');
\echo -- old employee self-edit of own profile (expect permission denied):
update public.profiles set name='Hacker' where id='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
reset role;

\echo === ADMIN ===
set role authenticated; select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',false);
\echo -- is_admin (expect t):
select public.is_admin();
\echo -- bookings visible (expect 4):
select count(*) from public.booking_enquiries;
\echo -- update status (expect UPDATE 1):
update public.booking_enquiries set status='Contacted' where full_name='Ravi Kumar' and location='Kondapur';
\echo -- update other column (expect permission denied):
update public.booking_enquiries set phone='9000000000';
\echo -- bad status (expect check violation):
update public.booking_enquiries set status='Hacked';
\echo -- advisor insert (expect INSERT 0 1):
insert into public.advisor_profiles(full_name,role_title,is_published) values ('New Advisor','Real Estate Advisor',false);
\echo -- draft hidden from public view, visible to admin table:
select count(*) as admin_sees from public.advisor_profiles;
\echo -- publish (expect UPDATE 1):
update public.advisor_profiles set is_published=true where full_name='New Advisor';
\echo -- storage insert (expect INSERT 0 1):
insert into storage.objects(bucket_id,name) values ('avatars','advisors/x/a.jpg');
\echo -- delete booking (expect DELETE 1):
delete from public.booking_enquiries where location='C';
\echo -- advisor delete (expect DELETE 1):
delete from public.advisor_profiles where full_name='New Advisor';
\echo -- admin cannot write admin_users via API (expect permission denied):
insert into public.admin_users(user_id) values ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb');
reset role;
\echo === END ===
