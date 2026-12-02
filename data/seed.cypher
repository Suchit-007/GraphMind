// Optional Neo4j seed for live Aura demos.
// The app ships an equivalent in-memory graph when NEO4J_* is unset.

CREATE CONSTRAINT entity_id IF NOT EXISTS FOR (n:Entity) REQUIRE n.id IS UNIQUE;

MERGE (a:Application:Entity {id:'app-core'})
SET a.name='Core Banking', a.description='Ledger, accounts, and posting';

MERGE (m:Module:Entity {id:'mod-account-update'})
SET m.name='ACCOUNT-UPDATE', m.description='COBOL module for account maintenance';

MERGE (p:Program:Entity {id:'prog-post-txn'})
SET p.name='POST-TXN', p.description='Posts customer transactions';

MERGE (t:Table:Entity {id:'tbl-account'})
SET t.name='ACCOUNT', t.description='Customer account master';

MERGE (f:Field:Entity {id:'fld-acct-balance'})
SET f.name='ACCT-BALANCE', f.description='Current account balance field';

MERGE (r:BusinessRule:Entity {id:'rule-overdraft'})
SET r.name='OVERDRAFT-LIMIT', r.description='Balance cannot go below limit';

MERGE (a)-[:CONTAINS]->(m)
MERGE (m)-[:CONTAINS]->(p)
MERGE (p)-[:DEPENDS_ON]->(m)
MERGE (p)-[:WRITES]->(t)
MERGE (r)-[:ENFORCES]->(f)
MERGE (r)-[:ENFORCES]->(t);
