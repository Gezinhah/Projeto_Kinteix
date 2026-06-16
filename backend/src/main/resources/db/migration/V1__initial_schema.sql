create table users (
    id bigint identity(1,1) primary key,
    email varchar(180) not null unique,
    password varchar(255) not null,
    role varchar(40) not null,
    active bit not null default 1,
    created_at datetime2 not null default sysdatetime(),
    updated_at datetime2 null
);
