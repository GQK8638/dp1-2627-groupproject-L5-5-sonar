-- One admin user, named admin1 with passwor 4dm1n and authority admin
INSERT INTO authorities(id,authority,version) VALUES (1,'ADMIN',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (1,'admin1','$2a$10$nMmTWAhPTqXqLDJTag3prumFrAJpsYtroxf0ojesFYq0k4PmcbWUS',1,'admin1@cluedo.test','ACTIVE',0);

-- Ten player users, named player1 with passwor 0wn3r
INSERT INTO authorities(id,authority,version) VALUES (2,'PLAYER',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (4,'player1','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player1@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (5,'player2','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player2@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (6,'player3','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player3@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (7,'player4','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player4@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (8,'player5','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player5@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (9,'player6','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player6@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (10,'player7','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player7@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (11,'player8','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player8@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (12,'player9','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player9@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (13,'player10','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'player10@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (14,'RNB4366','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'rnb4366@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (15,'JCN1074','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'jcn1074@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (16,'GQK8638','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'gqk8638@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (17,'MMT1651','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'mmt1651@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (18,'BTT1276','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'btt1276@cluedo.test','ACTIVE',0);
INSERT INTO appusers(id,username,password,authority,email,account_status,version) VALUES (19,'BYP5449','$2a$10$DaS6KIEfF5CRTFrxIoGc7emY3BpZZ0.fVjwA3NiJ.BjpGNmocaS3e',2,'byp5449@cluedo.test','ACTIVE',0);

-- Catálogo inicial de logros de participación y victorias
INSERT INTO achievements(id, name, description, metric, threshold, version) VALUES
    (1, 'Detective Novato', 'Participa en tu primera partida.', 'GAMES_PLAYED', 1, 0),
    (2, 'Maestro del Misterio', 'Gana 5 partidas.', 'GAMES_WON', 5, 0),
    (3, 'Caso resuelto', 'Resuelve el misterio antes que los demás por primera vez.', 'GAMES_WON', 1, 0),
    (4, 'Habitual de la mansión', 'Participa en cinco partidas de Cluedo hasta el final.', 'GAMES_PLAYED', 5, 0),
    (5, 'Veterano de la mansión', 'Completa veinte partidas en la mansión.', 'GAMES_PLAYED', 20, 0);
