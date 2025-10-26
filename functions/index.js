const functions = require("firebase-functions");
const admin = require("firebase-admin");
const express = require("express");
const cors = require("cors");
const Busboy = require("busboy");
const path = require("path");
const os = require("os");
const fs = require("fs");

// Initialize Firebase Admin SDK
admin.initializeApp({
  storageBucket: "pdfortress-2025.firebasestorage.app",
});

const db = admin.firestore();
const bucket = admin.storage().bucket();
const app = express();

// Automatically allow cross-origin requests
app.use(cors({ origin: true }));

// Conditionally apply express.json() middleware
app.use((req, res, next) => {
  if (req.is("application/json")) {
    return express.json()(req, res, next);
  }
  next();
});

// Authentication Middleware
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    const token = authHeader.split("Bearer ")[1];
    const decoded = await admin.auth().verifyIdToken(token);
    req.uid = decoded.uid;
    req.token = decoded;
    next();
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Invalid token" });
  }
}

// Admin-Only Middleware
function adminOnly(req, res, next) {
  // Re-enabled security check
  if (req.token.admin !== true) {
    return res.status(403).json({ message: "Forbidden: Admin access required" });
  }
  next();
}

// Endpoint 1: Upload Statement (Admin Only)
app.post("/statements", [authenticate, adminOnly], (req, res) => {
  const bb = Busboy({ headers: req.headers });
  const tmpdir = os.tmpdir();
  let fileWrites = [];
  let customerId;
  let uploadData;

  bb.on("field", (name, val) => {
    if (name === "customerId") {
      customerId = val;
    }
  });

  bb.on("file", (fieldname, file, info) => {
    if (fieldname !== "statement") {
      return;
    }
    const { filename, mimeType } = info;
    if (mimeType !== "application/pdf") {
      return res.status(400).json({ message: "Only PDF files are allowed" });
    }

    const filepath = path.join(tmpdir, filename);
    const writeStream = fs.createWriteStream(filepath);
    file.pipe(writeStream);

    const promise = new Promise((resolve, reject) => {
      writeStream.on("finish", () => {
        uploadData = { filepath, filename, mimeType };
        resolve();
      });
      writeStream.on("error", reject);
    });
    fileWrites.push(promise);
  });

  bb.on("finish", async () => {
    if (!customerId) {
      return res.status(400).json({ message: "customerId field is required" });
    }
    if (!uploadData) {
      return res.status(400).json({ message: "statement file is required" });
    }

    await Promise.all(fileWrites);

    const { filepath, filename, mimeType } = uploadData;
    const storagePath = `statements/${customerId}/${Date.now()}_${filename}`;

    try {
      await bucket.upload(filepath, {
        destination: storagePath,
        metadata: { contentType: mimeType },
      });

      const statementRef = await db.collection("statements").add({
        customerId: customerId,
        fileName: filename,
        storagePath: storagePath,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      fs.unlinkSync(filepath);

      res.status(201).json({
        message: "Statement uploaded successfully",
        id: statementRef.id,
      });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(500).send("File upload failed");
    }
  });
  
  req.pipe(bb);
});

// Endpoint 2: Get My Statements (Customer)
app.get("/statements", authenticate, async (req, res) => {
  try {
    const uid = req.uid;
    const snapshot = await db
      .collection("statements")
      .where("customerId", "==", uid)
      .get();

    if (snapshot.empty) {
      return res.json([]);
    }

    const statements = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(statements);
  } catch (err) {
    console.error("Error fetching statements:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Endpoint 3: Get Secure Download Link (Customer)

app.get("/statements/:statementId/download", authenticate, async (req, res) => {
  try {
    const uid = req.uid;
    const { statementId } = req.params;

    const doc = await db.collection("statements").doc(statementId).get();

    if (!doc.exists) {
      return res.status(404).json({ message: "Statement not found" });
    }

    const data = doc.data();

    if (data.customerId !== uid) {
      return res.status(403).json({ message: "Forbidden: You do not own this resource" });
    }

    const options = {
      version: "v4",
      action: "read",
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
    };

    const [url] = await bucket.file(data.storagePath).getSignedUrl(options);

    res.json({ downloadUrl: url });
  } catch (err) {
    console.error("Error generating download link:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Endpoint 4: Create User Doc on Signup
app.post('/user/signup', async (req, res) => {
  try {
    const { uid, email } = req.body;

    // Creates a simple user document
    const userDoc = {
      uid: uid,
      email: email,
      role: "customer", // Default role
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Set the document in the 'Users' collection with the UID as the ID
    await db.collection('Users').doc(uid).set(userDoc);
    res.json({ message: "User document created successfully" });

  } catch (err) {
    console.error("Error creating user document:", err);
    res.status(500).json({ message: 'Server error' });
  }
});

exports.api = functions.https.onRequest(app);