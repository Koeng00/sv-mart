-- V1: identity, rbac, refresh token
create table users (
    user_id         bigint generated always as identity primary key,
    public_id       uuid            not null unique default pg_catalog.gen_random_uuid(),
    username        varchar(80)     not null unique,
    email           varchar(255)    unique,
    password_hash   varchar(255)    not null,
    full_name       varchar(160)    not null,
    phone           varchar(30),
    is_active       boolean         not null default true,
    token_version   integer         not null default 1,
    last_login_at   timestamptz,
    created_at      pg_catalog.timestamptz not null default now(),
    created_by      bigint  references users(user_id),
    updated_at      pg_catalog.timestamptz not null default now(),
    updated_by      bigint  references users(user_id)
);

create table roles (
    role_id         bigint generated always as identity primary key,
    public_id       uuid            not null unique default pg_catalog.gen_random_uuid(),
    code            varchar(50)     not null unique,
    name            varchar(100)    not null,
    description     text,
    created_at      pg_catalog.timestamptz not null default now(),
    created_by      bigint  references users(user_id),
    updated_at      pg_catalog.timestamptz not null default now(),
    updated_by      bigint  references users(user_id)
);

create table permissions (
    permission_id   bigint generated always as identity primary key,
    public_id       uuid            not null unique default pg_catalog.gen_random_uuid(),
    code            varchar(100)    not null unique,
    name            varchar(120)    not null,
    module          varchar(60)     not null,
    description     text,
    created_at      pg_catalog.timestamptz not null default now(),
    created_by      bigint  references users(user_id),
    updated_at      pg_catalog.timestamptz not null default now(),
    updated_by      bigint  references users(user_id)
);

create table user_roles (
    user_id         bigint not null references users(user_id) on delete cascade,
    role_id         bigint not null references roles(role_id) on delete restrict,
    assigned_by     bigint references users(user_id),
    assigned_at     pg_catalog.timestamptz not null default now(),
    primary key (user_id, role_id)
);

create table role_permissions (
    role_id         bigint not null references roles(role_id) on delete cascade,
    permission_id   bigint not null references permissions(permission_id) on delete cascade,
    created_by      bigint references users(user_id),
    created_at      pg_catalog.timestamptz not null default now(),
    primary key (role_id, permission_id)
);

create table refresh_tokens (
    refresh_token_id        bigint generated always as identity primary key,
    public_id               pg_catalog.uuid not null unique default pg_catalog.gen_random_uuid(),
    user_id                 bigint not null references users(user_id),
    token_family_id         pg_catalog.uuid not null,
    token_hash              varchar(255) not null unique,
    replaced_by_token_id    bigint references refresh_tokens(refresh_token_id),
    device_info             varchar(255),
    ip_address              pg_catalog.inet,
    expires_at              pg_catalog.timestamptz not null,
    revoked_at              pg_catalog.timestamptz,
    revoked_by              bigint references users(user_id),
    revoked_reason          varchar(60),
    created_at              pg_catalog.timestamptz not null default now()
);

-- index
create index idx_refresh_token_user_active
    on refresh_tokens(user_id, expires_at)
    where revoked_at is null;

create index idx_refresh_token_family
    on refresh_tokens(token_family_id);


-- seed default roles & permissions
insert into roles (code, name, description) values
    ('ADMIN',   'Administrator', 'Full system management access'),
    ('CASHIER', 'Cashier',       'POS sales, register sessions, and pickup handover');

insert into permissions (code, name, module) values
    ('USER_MANAGE',      'Manage Users & Roles',      'AUTH'),
    ('PRODUCT_READ',     'View Product Catalogue',    'CATALOG'),
    ('PRODUCT_MANAGE',   'Create & Edit Products',    'CATALOG'),
    ('PURCHASE_MANAGE',  'Manage POs & Receiving',    'PURCHASING'),
    ('INVENTORY_READ',   'View Stock & Batches',      'INVENTORY'),                                             ('INVENTORY_ADJUST', 'Adjust Stock & Stocktake',  'INVENTORY'),
    ('SALE_CREATE',      'Process POS Sales',         'POS'),
    ('SALE_READ',        'View Sales & Receipts',     'POS'),
    ('DISCOUNT_APPROVE', 'Approve Cashier Discounts', 'POS'),
    ('EXPENSE_MANAGE',   'Manage & Approve Expenses', 'FINANCE'),
    ('PICKUP_MANAGE',    'Process Online Pickups',    'ONLINE_PICKUP'),
    ('REPORT_READ',      'View Financial Reports',    'REPORTS');

-- grand all permission to admin
insert into role_permissions (role_id, permission_id)
select r.role_id, p.permission_id
from roles r
cross join permissions p
where r.code = 'ADMIN';

-- grand cashier permission to cashier
insert into role_permissions (role_id, permission_id)
select r.role_id, p.permission_id
from roles r
join permissions p on p.code in (
    'PRODUCT_READ', 'INVENTORY_READ', 'SALE_CREATE', 'SALE_READ', 'PICKUP_MANAGE'
)
where r.code = 'CASHIER';