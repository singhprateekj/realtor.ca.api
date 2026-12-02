namespace realtor.ca.api;

using {shared_types.db.entities_ext as entities_ext} from '../node_modules/shared_types/db/entities_ext';

entity Property as projection on entities_ext.Property;

entity Member as projection on entities_ext.Member;

entity Office as projection on entities_ext.Office;

entity OpenHouse as projection on entities_ext.OpenHouse;

entity MemberIdentifier as projection on entities_ext.MemberIdentifier;

entity Destination as projection on entities_ext.Destination;

entity OfficeIdentifier as projection on entities_ext.OfficeIdentifier;

entity PropertyIdentifier as projection on entities_ext.PropertyIdentifier;

entity TestEntity as projection on entities_ext.TestEntity;
    