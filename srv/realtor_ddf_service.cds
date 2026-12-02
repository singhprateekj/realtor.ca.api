using {realtor.ca.api as listings} from '../db/schema';

service realtor_ddf_service {
  entity Property           as projection on listings.Property;
  action importProperty(skip: Integer, packet: Integer, top: Integer)           returns String;

  entity Member             as projection on listings.Member;
  action importMember(skip: Integer, packet: Integer, top: Integer)             returns String;

  entity Office             as projection on listings.Office;
  action importOffice(skip: Integer, packet: Integer, top: Integer)             returns String;

  entity OpenHouse          as projection on listings.OpenHouse;
  action importOpenHouse(skip: Integer, packet: Integer, top: Integer)          returns String;

  entity MemberIdentifier   as projection on listings.MemberIdentifier;
  action importMemberIdentifier(skip: Integer, packet: Integer, top: Integer)   returns String;

  entity Destination        as projection on listings.Destination;
  action importDestination(skip: Integer, packet: Integer, top: Integer)        returns String;

  entity OfficeIdentifier   as projection on listings.OfficeIdentifier;
  action importOfficeIdentifier(skip: Integer, packet: Integer, top: Integer)   returns String;

  entity PropertyIdentifier as projection on listings.PropertyIdentifier;
  action importPropertyIdentifier(skip: Integer, packet: Integer, top: Integer) returns String;

  entity TestEntity as projection on listings.TestEntity;
}
