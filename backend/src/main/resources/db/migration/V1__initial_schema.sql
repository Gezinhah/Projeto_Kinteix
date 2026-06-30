create table users (
    id bigint identity(1,1) primary key,
    email varchar(180) not null unique,
    password varchar(255) not null,
    role varchar(40) not null,
    full_name varchar(160) not null,
    phone varchar(30) null,
    active bit not null default 1,
    created_at datetime2 not null default sysdatetime(),
    updated_at datetime2 null
);

create table clinics (
    id bigint identity(1,1) primary key,
    user_id bigint not null unique,
    corporate_name varchar(180) not null,
    trade_name varchar(180) not null,
    cnpj varchar(30) null,
    specialty varchar(160) null,
    region varchar(120) not null,
    city varchar(120) not null,
    state_code varchar(2) not null,
    address_line varchar(200) null,
    neighborhood varchar(120) null,
    postal_code varchar(20) null,
    latitude decimal(10,7) null,
    longitude decimal(10,7) null,
    active bit not null default 1,
    created_at datetime2 not null default sysdatetime(),
    updated_at datetime2 null,
    constraint fk_clinics_user foreign key (user_id) references users (id)
);

create table patients (
    id bigint identity(1,1) primary key,
    user_id bigint not null unique,
    clinic_id bigint null,
    document_number varchar(30) null,
    birth_date date null,
    gender varchar(20) null,
    region varchar(120) null,
    city varchar(120) null,
    state_code varchar(2) null,
    active bit not null default 1,
    created_at datetime2 not null default sysdatetime(),
    updated_at datetime2 null,
    constraint fk_patients_user foreign key (user_id) references users (id),
    constraint fk_patients_clinic foreign key (clinic_id) references clinics (id)
);

create table professionals (
    id bigint identity(1,1) primary key,
    user_id bigint not null unique,
    clinic_id bigint null,
    license_number varchar(60) null,
    specialty varchar(160) not null,
    bio varchar(600) null,
    region varchar(120) not null,
    city varchar(120) not null,
    state_code varchar(2) not null,
    latitude decimal(10,7) null,
    longitude decimal(10,7) null,
    active bit not null default 1,
    created_at datetime2 not null default sysdatetime(),
    updated_at datetime2 null,
    constraint fk_professionals_user foreign key (user_id) references users (id),
    constraint fk_professionals_clinic foreign key (clinic_id) references clinics (id)
);

insert into users (email, password, role, full_name, phone)
values
('admin@kinetix.com', 'admin123', 'ADMIN', 'Administrador Kinetix', '(11) 90000-0001'),
('paciente@kinetix.com', 'paciente123', 'PATIENT', 'Joao Lima', '(11) 90000-0002'),
('clinica@kinetix.com', 'clinica123', 'CLINIC', 'Clinica Movimento Vivo', '(11) 90000-0003'),
('fisio@kinetix.com', '123456', 'PROFESSIONAL', 'Dra. Marina Costa', '(11) 90000-0004');

insert into clinics (
    user_id, corporate_name, trade_name, cnpj, specialty, region, city, state_code,
    address_line, neighborhood, postal_code, latitude, longitude
)
values (
    (select id from users where email = 'clinica@kinetix.com'),
    'Movimento Vivo Fisioterapia Ltda',
    'Clinica Movimento Vivo',
    '12.345.678/0001-90',
    'Reabilitacao ortopedica e esportiva',
    'Centro',
    'Sao Paulo',
    'SP',
    'Rua das Flores, 123',
    'Centro',
    '01000-000',
    -23.5505200,
    -46.6333080
);

insert into patients (
    user_id, clinic_id, document_number, birth_date, gender, region, city, state_code
)
values (
    (select id from users where email = 'paciente@kinetix.com'),
    (select id from clinics where trade_name = 'Clinica Movimento Vivo'),
    '123.456.789-10',
    '1995-08-22',
    'MASCULINO',
    'Vila Mariana',
    'Sao Paulo',
    'SP'
);

insert into professionals (
    user_id, clinic_id, license_number, specialty, bio, region, city, state_code, latitude, longitude
)
values (
    (select id from users where email = 'fisio@kinetix.com'),
    (select id from clinics where trade_name = 'Clínica Movimento Vivo'),
    'CREFITO-3 123456-F',
    'Fisioterapia ortopedica',
    'Atendimento clinico com foco em reabilitacao funcional e prevencao de lesoes.',
    'Vila Mariana',
    'Sao Paulo',
    'SP',
    -23.5880000,
    -46.6450000
);
