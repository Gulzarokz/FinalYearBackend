import jwt from 'jsonwebtoken';


export const authenticateDonor = (req, res, next) => {
  try {
    const token =
      req.headers.authorization?.split(" ")[1] ||
      req.cookies?.authToken;

    console.log("🔍 AUTH TOKEN:", token);
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("🔍 DECODED TOKEN:", decoded);

    if (decoded.role !== "Donor") {
      return res.status(403).json({ message: "Access denied: donor only" });
    }

    req.userId = decoded.userId;
    console.log("✅ Donor authenticated, userId:", req.userId);
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};



// export const authenticateReceiver = (req, res, next) => {
//     try {
//         const token =
//             req.headers.authorization?.split(" ")[1] ||
//             req.cookies?.authToken;

//         if (!token) {
//             return res.status(401).json({ message: "No token provided" });
//         }

//         const decoded = jwt.verify(token, process.env.JWT_SECRET);

//         if (decoded.role !== "receiver") {
//             return res.status(403).json({ message: "Access denied: receiver only" });
//         }

//         req.userId = decoded.userId;
//         next();

//     } catch (err) {
//         res.status(401).json({ message: "Invalid or expired token" });
//     }
// };




export const authenticateReceiver = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1] || req.cookies?.authToken;

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "receiver") {
      return res.status(403).json({ message: "Access denied: receiver only" });
    }

    // Ensure we use the correct field from JWT
    // req.userId = decoded.userId || decoded.id; // handle both cases
    // req.userId = decoded.userId;
    req.userId = decoded.userId;

    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token", error: err.message });
  }
};



