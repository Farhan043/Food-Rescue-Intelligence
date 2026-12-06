// ==========================================
// FOOD RESCUE INTELLIGENCE
// Complete Backend Server
// Node.js + Express + Oracle + JWT
// ==========================================

require("dotenv").config();
const cors = require("cors");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const getConnection = require("./config/db");

const app = express();
const PORT = 5000;

// ==========================================
// MIDDLEWARE
// ==========================================
app.use(
  cors({
    origin: "http://localhost:3000",
  }),
);

app.use(express.json());

// ==========================================
// 1. HOME API
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Food Rescue Intelligence Backend!",
  });
});

// ==========================================
// PUBLIC ORGANIZATION LOCATIONS API
// ==========================================

app.get("/api/organizations/locations", async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const result = await connection.execute(`
      SELECT
        RESTAURANT_NAME AS ORGANIZATION_NAME,
        ADDRESS,
        CITY,
        LATITUDE,
        LONGITUDE,
        'RESTAURANT' AS ORGANIZATION_TYPE
      FROM RESTAURANTS
      WHERE VERIFICATION_STATUS = 'VERIFIED'
        AND LATITUDE IS NOT NULL
        AND LONGITUDE IS NOT NULL

      UNION ALL

      SELECT
        NGO_NAME AS ORGANIZATION_NAME,
        ADDRESS,
        CITY,
        LATITUDE,
        LONGITUDE,
        'NGO' AS ORGANIZATION_TYPE
      FROM NGOS
      WHERE VERIFICATION_STATUS = 'VERIFIED'
        AND LATITUDE IS NOT NULL
        AND LONGITUDE IS NOT NULL
    `);

    const organizations = result.rows.map((row) => ({
      organizationName: row[0],
      address: row[1],
      city: row[2],
      latitude: Number(row[3]),
      longitude: Number(row[4]),
      type: row[5],
    }));

    res.json({
      success: true,
      organizations,
    });

  } catch (error) {
    console.error("Organization Locations Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch organization locations",
    });

  } finally {
    if (connection) await connection.close();
  }
});

// ==========================================
// 2. JWT AUTHENTICATION MIDDLEWARE
// ==========================================

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token required",
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    req.user = user;

    next();
  });
}

// ==========================================
// 3. ROLE-BASED ACCESS MIDDLEWARE
// ==========================================

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    next();
  };
}

// ==========================================
// 4. USER REGISTRATION API
// ==========================================

// ==========================================
// 4. USER REGISTRATION API
// ==========================================

app.post("/api/register", async (req, res) => {
  let connection;

  try {
    const {
  name,
  email,
  password,
  role,
  phone,
  organizationName,
  address,
  city,
  latitude,
  longitude,
} = req.body;

    // Validate common fields
    if (!name || !email || !password || !role || !phone) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const userRole = String(role).toUpperCase();
    const userEmail = String(email).trim().toLowerCase();

    // Public registration cannot create ADMIN accounts
    const validRoles = ["RESTAURANT", "NGO", "VOLUNTEER"];

    if (!validRoles.includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration role",
      });
    }

    // NGO and Restaurant require organization details
    if (
      ["NGO", "RESTAURANT"].includes(userRole) &&
      (
        !organizationName ||
        !String(organizationName).trim() ||
        !address ||
        !String(address).trim() ||
        !city ||
        !String(city).trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Organization name, address and city are required",
      });
    }

    // Validate optional location coordinates
let savedLatitude = null;
let savedLongitude = null;

if (
  latitude !== null &&
  latitude !== undefined &&
  longitude !== null &&
  longitude !== undefined
) {
  savedLatitude = Number(latitude);
  savedLongitude = Number(longitude);

  if (
    !Number.isFinite(savedLatitude) ||
    !Number.isFinite(savedLongitude) ||
    savedLatitude < -90 ||
    savedLatitude > 90 ||
    savedLongitude < -180 ||
    savedLongitude > 180
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid location coordinates",
    });
  }
} else if (
  (latitude !== null && latitude !== undefined) ||
  (longitude !== null && longitude !== undefined)
) {
  return res.status(400).json({
    success: false,
    message: "Both latitude and longitude are required together",
  });
}
    connection = await getConnection();

    const passwordHash = await bcrypt.hash(password, 10);

    // STEP 1: Create USER
    const userInsert = await connection.execute(
      `INSERT INTO USERS
       (FULL_NAME, EMAIL, PHONE, PASSWORD_HASH, USER_ROLE)
       VALUES
       (:name, :email, :phone, :passwordHash, :role)
       RETURNING USER_ID INTO :userId`,
      {
        name: String(name).trim(),
        email: userEmail,
        phone: String(phone).trim(),
        passwordHash,
        role: userRole,
        userId: {
          dir: require("oracledb").BIND_OUT,
          type: require("oracledb").NUMBER,
        },
      }
    );

    const userId = userInsert.outBinds.userId[0];

  // STEP 2: Create NGO profile
if (userRole === "NGO") {
  await connection.execute(
    `INSERT INTO NGOS
     (
       USER_ID,
       NGO_NAME,
       ADDRESS,
       CITY,
       LATITUDE,
       LONGITUDE,
       VERIFICATION_STATUS
     )
     VALUES
     (
       :userId,
       :organizationName,
       :address,
       :city,
       :latitude,
       :longitude,
       'PENDING'
     )`,
    {
      userId,
      organizationName: String(organizationName).trim(),
      address: String(address).trim(),
      city: String(city).trim(),
      latitude: savedLatitude,
      longitude: savedLongitude,
    }
  );
}

  
  // STEP 3: Create RESTAURANT profile
else if (userRole === "RESTAURANT") {
  await connection.execute(
    `INSERT INTO RESTAURANTS
     (
       USER_ID,
       RESTAURANT_NAME,
       ADDRESS,
       CITY,
       LATITUDE,
       LONGITUDE,
       VERIFICATION_STATUS
     )
     VALUES
     (
       :userId,
       :organizationName,
       :address,
       :city,
       :latitude,
       :longitude,
       'PENDING'
     )`,
    {
      userId,
      organizationName: String(organizationName).trim(),
      address: String(address).trim(),
      city: String(city).trim(),
      latitude: savedLatitude,
      longitude: savedLongitude,
    }
  );
}

    // STEP 4: Create VOLUNTEER profile
    else if (userRole === "VOLUNTEER") {
      await connection.execute(
        `INSERT INTO VOLUNTEERS
         (USER_ID, AVAILABILITY_STATUS, JOINING_DATE)
         VALUES
         (:userId, 'AVAILABLE', SYSDATE)`,
        {
          userId,
        }
      );
    }

    // STEP 5: Save everything together
    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "User and profile registered successfully!",
      accountStatus: "PENDING",
      profileStatus:
        userRole === "VOLUNTEER" ? "AVAILABLE" : "PENDING",
    });

  } catch (error) {

    if (connection) {
      await connection.rollback();
    }

    if (error.errorNum === 1) {
      return res.status(409).json({
        success: false,
        message: "Email already registered or profile already exists",
      });
    }

    console.error("Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Check backend terminal.",
    });

  } finally {

    if (connection) {
      await connection.close();
    }
  }
});

// ==========================================
// 5. USER LOGIN API
// ==========================================

app.post("/api/login", async (req, res) => {
  let connection;

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    connection = await getConnection();

    const result = await connection.execute(
      `SELECT USER_ID,
                    FULL_NAME,
                    EMAIL,
                    PASSWORD_HASH,
                    USER_ROLE,
                    ACCOUNT_STATUS
             FROM USERS
             WHERE EMAIL = :email`,
      {
        email: email.trim().toLowerCase(),
      },
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user[3]);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user[5] !== "ACTIVE") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active yet",
      });
    }

    const token = jwt.sign(
      {
        userId: user[0],
        role: user[4],
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );

    res.json({
      success: true,
      message: "Login successful",

      token: token,

      user: {
        id: user[0],
        name: user[1],
        email: user[2],
        role: user[4],
        status: user[5],
      },
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

// ==========================================
// 6. USER PROFILE API
// ==========================================

app.get("/api/profile", authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: "Profile accessed successfully",
    user: req.user,
  });
});

// ==========================================
// 7. GET ALL USERS API
// ADMIN ONLY
// ==========================================

app.get(
  "/api/users",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT USER_ID,
                        FULL_NAME,
                        EMAIL,
                        USER_ROLE,
                        ACCOUNT_STATUS
                 FROM USERS
                 ORDER BY USER_ID`,
      );

      res.json({
        success: true,
        users: result.rows,
      });
    } catch (error) {
      console.error("Users API Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch users",
      });
    } finally {
      if (connection) {
        await connection.close();
      }
    }
  },
);

// ==========================================
// GET AVAILABLE VOLUNTEERS
// ADMIN ONLY
// ==========================================

app.get(
  "/api/admin/available-volunteers",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
            V.VOLUNTEER_ID,
            U.FULL_NAME,
            U.EMAIL,
            V.AVAILABILITY_STATUS
         FROM VOLUNTEERS V
         JOIN USERS U
           ON V.USER_ID = U.USER_ID
         WHERE U.ACCOUNT_STATUS = 'ACTIVE'
           AND V.AVAILABILITY_STATUS = 'AVAILABLE'
         ORDER BY U.FULL_NAME`
      );

      res.json({
        success: true,
        volunteers: result.rows
      });

    } catch (error) {
      console.error("Available Volunteers Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch available volunteers"
      });

    } finally {
      if (connection) await connection.close();
    }
  }
);
// ==========================================
// 8. NGO DASHBOARD API
// ==========================================

app.get(
  "/api/ngo/dashboard",
  authenticateToken,
  allowRoles("NGO"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const profileResult = await connection.execute(
        `SELECT NGO_ID, NGO_NAME, ADDRESS, CITY,
                        VERIFICATION_STATUS
                 FROM NGOS
                 WHERE USER_ID = :userId`,
        { userId: req.user.userId },
      );

      const donationCount = await connection.execute(
        `SELECT COUNT(*)
                 FROM FOOD_DONATIONS
                 WHERE AVAILABLE_QUANTITY > 0
                 AND USE_BY > CURRENT_TIMESTAMP
                 AND DONATION_STATUS IN
                 ('AVAILABLE', 'PARTIALLY_RESERVED')`,
      );

      const requestStats = await connection.execute(
        `SELECT COUNT(*),
                        COUNT(CASE
                            WHEN REQUEST_STATUS = 'PENDING'
                            THEN 1
                        END)
                 FROM FOOD_REQUESTS FR
                 JOIN NGOS N ON FR.NGO_ID = N.NGO_ID
                 WHERE N.USER_ID = :userId`,
        { userId: req.user.userId },
      );

      const deliveryStats = await connection.execute(
        `SELECT COUNT(*)
                 FROM DISTRIBUTIONS D
                 JOIN FOOD_REQUESTS FR
                    ON D.REQUEST_ID = FR.REQUEST_ID
                 JOIN NGOS N
                    ON FR.NGO_ID = N.NGO_ID
                 WHERE N.USER_ID = :userId
                 AND D.DISTRIBUTION_STATUS NOT IN
                 ('RECEIVED', 'CANCELLED')`,
        { userId: req.user.userId },
      );

      res.json({
        success: true,
        profile: profileResult.rows[0] || null,
        stats: {
          availableDonations: Number(donationCount.rows[0][0]),
          myRequests: Number(requestStats.rows[0][0]),
          pendingRequests: Number(requestStats.rows[0][1]),
          activeDeliveries: Number(deliveryStats.rows[0][0]),
        },
      });
    } catch (error) {
      console.error("NGO Dashboard Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to load NGO dashboard",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 9. RESTAURANT DASHBOARD API
// ==========================================

app.get(
  "/api/restaurant/dashboard",
  authenticateToken,
  allowRoles("RESTAURANT"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Restaurant Dashboard",
      userId: req.user.userId,
    });
  },
);

// ==========================================
// 10. VOLUNTEER DASHBOARD API
// ==========================================

app.get(
  "/api/volunteer/dashboard",
  authenticateToken,
  allowRoles("VOLUNTEER"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to Volunteer Dashboard",
      userId: req.user.userId,
    });
  },
);

// ==========================================
// 11. CREATE FOOD DONATION API
// RESTAURANT ONLY
// ==========================================

app.post(
  "/api/donations",
  authenticateToken,
  allowRoles("RESTAURANT"),
  async (req, res) => {
    let connection;

    try {
      const {
        categoryId,
        foodName,
        description,
        quantity,
        unit,
        preparedAt,
        useBy,
      } = req.body;

      if (
        !categoryId ||
        !foodName ||
        !quantity ||
        !unit ||
        !preparedAt ||
        !useBy
      ) {
        return res.status(400).json({
          success: false,
          message: "Required donation details are missing",
        });
      }

      const amount = Number(quantity);
      const category = Number(categoryId);
      const preparedDate = new Date(preparedAt);
      const expiryDate = new Date(useBy);

      if (
        !Number.isFinite(amount) ||
        !Number.isInteger(amount) ||
        amount <= 0 ||
        !Number.isInteger(category) ||
        category <= 0 ||
        Number.isNaN(preparedDate.getTime()) ||
        Number.isNaN(expiryDate.getTime()) ||
        expiryDate <= preparedDate
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid quantity, category or dates",
        });
      }

      if (expiryDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Food expiry time must be in the future",
        });
      }

      connection = await getConnection();

      // Verify restaurant account
      const restaurant = await connection.execute(
        `SELECT RESTAURANT_ID
                 FROM RESTAURANTS
                 WHERE USER_ID = :userId
                 AND VERIFICATION_STATUS = 'VERIFIED'`,
        { userId: req.user.userId },
      );

      if (restaurant.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: "Verified restaurant profile not found",
        });
      }

      const restaurantId = restaurant.rows[0][0];

      // Check food category
      const categoryCheck = await connection.execute(
        `SELECT CATEGORY_ID
                 FROM FOOD_CATEGORIES
                 WHERE CATEGORY_ID = :categoryId`,
        { categoryId: category },
      );

      if (categoryCheck.rows.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid food category",
        });
      }

      const result = await connection.execute(
        `INSERT INTO FOOD_DONATIONS
                (
                    RESTAURANT_ID,
                    CATEGORY_ID,
                    FOOD_NAME,
                    DESCRIPTION,
                    TOTAL_QUANTITY,
                    AVAILABLE_QUANTITY,
                    UNIT,
                    PREPARED_AT,
                    USE_BY,
                    DONATION_STATUS
                )
                VALUES
                (
                    :restaurantId,
                    :categoryId,
                    :foodName,
                    :description,
                    :quantity,
                    :quantity,
                    :unit,
                    :preparedAt,
                    :useBy,
                    'AVAILABLE'
                )
                RETURNING DONATION_ID INTO :donationId`,
        {
          restaurantId,
          categoryId: category,
          foodName: foodName.trim(),
          description: description || null,
          quantity: amount,
          unit: unit.trim(),
          preparedAt: preparedDate,
          useBy: expiryDate,
          donationId: {
            dir: require("oracledb").BIND_OUT,
            type: require("oracledb").NUMBER,
          },
        },
      );

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Food donation created successfully",
        donationId: result.outBinds.donationId[0],
      });
    } catch (error) {
      if (connection) {
        await connection.rollback();
      }

      console.error("Donation Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to create donation",
      });
    } finally {
      if (connection) {
        await connection.close();
      }
    }
  },
);

// ==========================================
// 12. VIEW AVAILABLE FOOD DONATIONS API
// AUTHENTICATED USERS
// ==========================================

app.get("/api/donations", authenticateToken, async (req, res) => {
  let connection;

  try {
    connection = await getConnection();

    const result = await connection.execute(
      `SELECT
                    D.DONATION_ID,
                    R.RESTAURANT_NAME,
                    C.CATEGORY_NAME,
                    D.FOOD_NAME,
                    D.DESCRIPTION,
                    D.AVAILABLE_QUANTITY,
                    D.UNIT,
                    D.PREPARED_AT,
                    D.USE_BY
                 FROM FOOD_DONATIONS D
                 JOIN RESTAURANTS R
                    ON D.RESTAURANT_ID = R.RESTAURANT_ID
                 JOIN FOOD_CATEGORIES C
                    ON D.CATEGORY_ID = C.CATEGORY_ID
                 WHERE D.AVAILABLE_QUANTITY > 0
                   AND D.USE_BY > CURRENT_TIMESTAMP
                   AND D.DONATION_STATUS IN
                       ('AVAILABLE', 'PARTIALLY_RESERVED')
                 ORDER BY D.CREATED_AT DESC`,
    );

    res.json({
      success: true,
      donations: result.rows,
    });
  } catch (error) {
    console.error("Donation Fetch Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch donations",
    });
  } finally {
    if (connection) {
      await connection.close();
    }
  }
});

// ==========================================
// 13. VIEW MY DONATIONS API
// RESTAURANT ONLY
// ==========================================

app.get(
  "/api/donations/my",
  authenticateToken,
  allowRoles("RESTAURANT"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    D.DONATION_ID,
                    D.FOOD_NAME,
                    C.CATEGORY_NAME,
                    D.TOTAL_QUANTITY,
                    D.AVAILABLE_QUANTITY,
                    D.UNIT,
                    D.DONATION_STATUS,
                    D.USE_BY
                 FROM FOOD_DONATIONS D
                 JOIN RESTAURANTS R
                    ON D.RESTAURANT_ID = R.RESTAURANT_ID
                 JOIN FOOD_CATEGORIES C
                    ON D.CATEGORY_ID = C.CATEGORY_ID
                 WHERE R.USER_ID = :userId
                 ORDER BY D.CREATED_AT DESC`,
        { userId: req.user.userId },
      );

      res.json({
        success: true,
        donations: result.rows,
      });
    } catch (error) {
      console.error("My Donations Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch your donations",
      });
    } finally {
      if (connection) {
        await connection.close();
      }
    }
  },
);

// ==========================================
// 14. CREATE FOOD REQUEST API
// NGO ONLY
// ==========================================

app.post(
  "/api/requests",
  authenticateToken,
  allowRoles("NGO"),
  async (req, res) => {
    let connection;

    try {
      const { donationId, requestedQuantity, requiredBy, remarks } = req.body;

      if (!donationId || !requestedQuantity || !requiredBy) {
        return res.status(400).json({
          success: false,
          message: "Required fields are missing",
        });
      }

      const quantity = Number(requestedQuantity);
      const id = Number(donationId);
      const deadline = new Date(requiredBy);

      if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        Number.isNaN(deadline.getTime()) ||
        deadline <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid donation, quantity or deadline",
        });
      }

      connection = await getConnection();

      // Check NGO verification
      const ngo = await connection.execute(
        `SELECT NGO_ID
                 FROM NGOS
                 WHERE USER_ID = :userId
                 AND VERIFICATION_STATUS = 'VERIFIED'`,
        { userId: req.user.userId },
      );

      if (ngo.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: "Verified NGO profile required",
        });
      }

      const ngoId = ngo.rows[0][0];

      // Check available donation
      const donation = await connection.execute(
        `SELECT AVAILABLE_QUANTITY
                 FROM FOOD_DONATIONS
                 WHERE DONATION_ID = :id
                 AND USE_BY > CURRENT_TIMESTAMP
                 AND DONATION_STATUS IN
                     ('AVAILABLE', 'PARTIALLY_RESERVED')`,
        { id },
      );

      if (donation.rows.length === 0 || donation.rows[0][0] < quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient or unavailable food",
        });
      }

      // Create request
      const result = await connection.execute(
        `INSERT INTO FOOD_REQUESTS
                (
                    NGO_ID,
                    DONATION_ID,
                    REQUESTED_QUANTITY,
                    REQUIRED_BY,
                    REQUEST_STATUS,
                    REMARKS
                )
                VALUES
                (
                    :ngoId,
                    :donationId,
                    :quantity,
                    :requiredBy,
                    'PENDING',
                    :remarks
                )
                RETURNING REQUEST_ID INTO :requestId`,
        {
          ngoId,
          donationId: id,
          quantity,
          requiredBy: deadline,
          remarks: remarks || null,
          requestId: {
            dir: require("oracledb").BIND_OUT,
            type: require("oracledb").NUMBER,
          },
        },
      );

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Food request submitted successfully",
        requestId: result.outBinds.requestId[0],
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error("Request Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to create food request",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 15. VIEW MY FOOD REQUESTS
// NGO ONLY
// ==========================================

app.get(
  "/api/requests/my",
  authenticateToken,
  allowRoles("NGO"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    FR.REQUEST_ID,
                    FD.FOOD_NAME,
                    FR.REQUESTED_QUANTITY,
                    FD.UNIT,
                    FR.REQUEST_STATUS,
                    FR.REQUEST_DATE,
                    FR.REQUIRED_BY
                 FROM FOOD_REQUESTS FR
                 JOIN NGOS N ON FR.NGO_ID = N.NGO_ID
                 JOIN FOOD_DONATIONS FD
                    ON FR.DONATION_ID = FD.DONATION_ID
                 WHERE N.USER_ID = :userId
                 ORDER BY FR.REQUEST_DATE DESC`,
        { userId: req.user.userId },
      );

      res.json({
        success: true,
        requests: result.rows,
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch requests",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 16. VIEW ALL FOOD REQUESTS
// ADMIN ONLY
// ==========================================

app.get(
  "/api/requests",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    FR.REQUEST_ID,
                    N.NGO_NAME,
                    FD.FOOD_NAME,
                    FR.REQUESTED_QUANTITY,
                    FD.UNIT,
                    FR.REQUEST_STATUS,
                    FR.REQUEST_DATE
                 FROM FOOD_REQUESTS FR
                 JOIN NGOS N ON FR.NGO_ID = N.NGO_ID
                 JOIN FOOD_DONATIONS FD
                    ON FR.DONATION_ID = FD.DONATION_ID
                 ORDER BY FR.REQUEST_DATE DESC`,
      );

      res.json({
        success: true,
        requests: result.rows,
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch all requests",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 17. APPROVE FOOD REQUEST
// ADMIN ONLY
// ==========================================

app.put(
  "/api/requests/:id/approve",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      const requestId = Number(req.params.id);

      if (!Number.isInteger(requestId) || requestId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid request ID",
        });
      }

      connection = await getConnection();

      const result = await connection.execute(
        `UPDATE FOOD_REQUESTS
                 SET REQUEST_STATUS = 'APPROVED'
                 WHERE REQUEST_ID = :requestId
                 AND REQUEST_STATUS = 'PENDING'`,
        { requestId },
      );

      if (result.rowsAffected === 0) {
        await connection.rollback();

        return res.status(404).json({
          success: false,
          message: "Pending request not found",
        });
      }

      await connection.commit();

      res.json({
        success: true,
        message: "Food request approved successfully",
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to approve request",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// GET AVAILABLE VOLUNTEERS
// ADMIN ONLY
// ==========================================

app.get(
  "/api/volunteers/available",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
            V.VOLUNTEER_ID,
            U.FULL_NAME,
            U.PHONE,
            V.AVAILABILITY_STATUS
         FROM VOLUNTEERS V
         JOIN USERS U
            ON V.USER_ID = U.USER_ID
         WHERE V.AVAILABILITY_STATUS = 'AVAILABLE'
           AND U.ACCOUNT_STATUS = 'ACTIVE'
         ORDER BY U.FULL_NAME`
      );

      res.json({
        success: true,
        volunteers: result.rows
      });

    } catch (error) {
      console.error("Available Volunteers Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch available volunteers"
      });

    } finally {
      if (connection) await connection.close();
    }
  }
);
// ==========================================
// 18. CREATE DISTRIBUTION
// ADMIN ONLY
// ==========================================

app.post(
  "/api/distributions",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      const { requestId, volunteerId, allocatedQuantity } = req.body;

      const quantity = Number(allocatedQuantity);
      const request = Number(requestId);
      const volunteer = Number(volunteerId);

      if (
        !Number.isInteger(request) ||
        request <= 0 ||
        !Number.isInteger(volunteer) ||
        volunteer <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid distribution details",
        });
      }

      connection = await getConnection();

      // Lock and check request
      const requestResult = await connection.execute(
        `SELECT DONATION_ID, REQUESTED_QUANTITY,
                        REQUEST_STATUS
                 FROM FOOD_REQUESTS
                 WHERE REQUEST_ID = :requestId
                 FOR UPDATE`,
        { requestId: request },
      );

      if (requestResult.rows.length === 0) {
        throw new Error("Food request not found");
      }

      const requestData = requestResult.rows[0];

      if (!["APPROVED", "PARTIALLY_FULFILLED"].includes(requestData[2])) {
        throw new Error("Request is not approved for distribution");
      }

      // Check previous allocations
      const allocationResult = await connection.execute(
        `SELECT NVL(SUM(ALLOCATED_QUANTITY), 0)
                 FROM DISTRIBUTIONS
                 WHERE REQUEST_ID = :requestId
                 AND DISTRIBUTION_STATUS <> 'CANCELLED'`,
        { requestId: request },
      );

      const alreadyAllocated = Number(allocationResult.rows[0][0]);

      const remainingRequest = Number(requestData[1]) - alreadyAllocated;

      if (quantity > remainingRequest) {
        throw new Error("Quantity exceeds remaining request");
      }

      // Lock donation and check availability
      const donationResult = await connection.execute(
        `SELECT AVAILABLE_QUANTITY, USE_BY
                 FROM FOOD_DONATIONS
                 WHERE DONATION_ID = :donationId
                 FOR UPDATE`,
        { donationId: requestData[0] },
      );

      if (donationResult.rows.length === 0) {
        throw new Error("Donation not found");
      }

      const availableQuantity = Number(donationResult.rows[0][0]);

      if (
        donationResult.rows[0][1] <= new Date() ||
        availableQuantity < quantity
      ) {
        throw new Error("Food expired or insufficient quantity");
      }

      // Lock and check volunteer
      const volunteerResult = await connection.execute(
        `SELECT VOLUNTEER_ID, AVAILABILITY_STATUS
                 FROM VOLUNTEERS
                 WHERE VOLUNTEER_ID = :volunteerId
                 FOR UPDATE`,
        { volunteerId: volunteer },
      );

      if (
        volunteerResult.rows.length === 0 ||
        volunteerResult.rows[0][1] !== "AVAILABLE"
      ) {
        throw new Error("Volunteer is not available");
      }

      // Insert distribution
      const distributionResult = await connection.execute(
        `INSERT INTO DISTRIBUTIONS
                (
                    REQUEST_ID,
                    VOLUNTEER_ID,
                    ALLOCATED_QUANTITY,
                    DISTRIBUTION_STATUS
                )
                VALUES
                (
                    :requestId,
                    :volunteerId,
                    :quantity,
                    'ASSIGNED'
                )
                RETURNING DISTRIBUTION_ID INTO :distributionId`,
        {
          requestId: request,
          volunteerId: volunteer,
          quantity,
          distributionId: {
            dir: require("oracledb").BIND_OUT,
            type: require("oracledb").NUMBER,
          },
        },
      );

      // Update available food
      const newAvailable = availableQuantity - quantity;

      await connection.execute(
        `UPDATE FOOD_DONATIONS
                 SET AVAILABLE_QUANTITY = :newAvailable,
                     DONATION_STATUS = :status
                 WHERE DONATION_ID = :donationId`,
        {
          newAvailable,
          status: newAvailable === 0 ? "FULLY_RESERVED" : "PARTIALLY_RESERVED",
          donationId: requestData[0],
        },
      );

      // Update request status
      const newAllocated = alreadyAllocated + quantity;

      await connection.execute(
        `UPDATE FOOD_REQUESTS
                 SET REQUEST_STATUS = :status
                 WHERE REQUEST_ID = :requestId`,
        {
          status:
            newAllocated === Number(requestData[1])
              ? "FULFILLED"
              : "PARTIALLY_FULFILLED",
          requestId: request,
        },
      );

      // Mark volunteer busy
      await connection.execute(
        `UPDATE VOLUNTEERS
                 SET AVAILABILITY_STATUS = 'ON_DELIVERY'
                 WHERE VOLUNTEER_ID = :volunteerId`,
        { volunteerId: volunteer },
      );

      await connection.commit();

      res.status(201).json({
        success: true,
        message: "Distribution created and volunteer assigned",
        distributionId: distributionResult.outBinds.distributionId[0],
        allocatedQuantity: quantity,
        remainingDonationQuantity: newAvailable,
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error("Distribution Error:", error.message);

      res.status(400).json({
        success: false,
        message: error.message,
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 19. VIEW ALL DISTRIBUTIONS
// ADMIN ONLY
// ==========================================

app.get(
  "/api/distributions",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    D.DISTRIBUTION_ID,
                    D.REQUEST_ID,
                    V.VOLUNTEER_ID,
                    U.FULL_NAME AS VOLUNTEER_NAME,
                    D.ALLOCATED_QUANTITY,
                    D.DISTRIBUTION_STATUS,
                    D.ASSIGNED_AT
                 FROM DISTRIBUTIONS D
                 JOIN VOLUNTEERS V
                    ON D.VOLUNTEER_ID = V.VOLUNTEER_ID
                 JOIN USERS U
                    ON V.USER_ID = U.USER_ID
                 ORDER BY D.ASSIGNED_AT DESC`,
      );

      res.json({
        success: true,
        distributions: result.rows,
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch distributions",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 20. VIEW ASSIGNED DELIVERIES
// VOLUNTEER ONLY
// ==========================================

app.get(
  "/api/volunteer/deliveries",
  authenticateToken,
  allowRoles("VOLUNTEER"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    D.DISTRIBUTION_ID,
                    D.REQUEST_ID,
                    FD.FOOD_NAME,
                    D.ALLOCATED_QUANTITY,
                    FD.UNIT,
                    D.DISTRIBUTION_STATUS,
                    N.NGO_NAME,
                    N.ADDRESS
                 FROM DISTRIBUTIONS D
                 JOIN VOLUNTEERS V
                    ON D.VOLUNTEER_ID = V.VOLUNTEER_ID
                 JOIN FOOD_REQUESTS FR
                    ON D.REQUEST_ID = FR.REQUEST_ID
                 JOIN FOOD_DONATIONS FD
                    ON FR.DONATION_ID = FD.DONATION_ID
                 JOIN NGOS N
                    ON FR.NGO_ID = N.NGO_ID
                 WHERE V.USER_ID = :userId
                 ORDER BY D.ASSIGNED_AT DESC`,
        { userId: req.user.userId },
      );

      res.json({
        success: true,
        deliveries: result.rows,
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch deliveries",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 21. UPDATE DELIVERY STATUS
// VOLUNTEER ONLY
// ==========================================

app.put(
  "/api/volunteer/deliveries/:id/status",
  authenticateToken,
  allowRoles("VOLUNTEER"),
  async (req, res) => {
    let connection;

    try {
      const distributionId = Number(req.params.id);
      const { status } = req.body;

      const allowedStatuses = ["PICKED_UP", "IN_TRANSIT", "DELIVERED"];

      if (
        !Number.isInteger(distributionId) ||
        distributionId <= 0 ||
        !allowedStatuses.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid distribution ID or status",
        });
      }

      connection = await getConnection();

      const distribution = await connection.execute(
        `SELECT D.DISTRIBUTION_STATUS
                 FROM DISTRIBUTIONS D
                 JOIN VOLUNTEERS V
                    ON D.VOLUNTEER_ID = V.VOLUNTEER_ID
                 WHERE D.DISTRIBUTION_ID = :distributionId
                 AND V.USER_ID = :userId
                 FOR UPDATE`,
        {
          distributionId,
          userId: req.user.userId,
        },
      );

      if (distribution.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Assigned delivery not found",
        });
      }

      const currentStatus = distribution.rows[0][0];

      const nextStatus = {
        ASSIGNED: "PICKED_UP",
        PICKED_UP: "IN_TRANSIT",
        IN_TRANSIT: "DELIVERED",
      };

      if (nextStatus[currentStatus] !== status) {
        return res.status(400).json({
          success: false,
          message: "Invalid delivery status transition",
        });
      }

      await connection.execute(
        `UPDATE DISTRIBUTIONS
                 SET DISTRIBUTION_STATUS = :status,
                     COMPLETED_AT = CASE
                         WHEN :status = 'DELIVERED'
                         THEN CURRENT_TIMESTAMP
                         ELSE COMPLETED_AT
                     END
                 WHERE DISTRIBUTION_ID = :distributionId`,
        { status, distributionId },
      );

      await connection.execute(
        `INSERT INTO DELIVERY_UPDATES
                 (DISTRIBUTION_ID, UPDATED_BY,
                  DELIVERY_STATUS, DESCRIPTION)
                 VALUES
                 (:distributionId, :userId, :status, :description)`,
        {
          distributionId,
          userId: req.user.userId,
          status,
          description: "Delivery status updated by volunteer",
        },
      );

      if (status === "DELIVERED") {
        await connection.execute(
          `UPDATE VOLUNTEERS
                     SET AVAILABILITY_STATUS = 'AVAILABLE'
                     WHERE USER_ID = :userId`,
          { userId: req.user.userId },
        );
      }

      await connection.commit();

      res.json({
        success: true,
        message: "Delivery status updated",
        status,
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to update delivery status",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 22. VIEW DELIVERY DETAILS
// VOLUNTEER ONLY
// ==========================================

app.get(
  "/api/volunteer/deliveries/:id",
  authenticateToken,
  allowRoles("VOLUNTEER"),
  async (req, res) => {
    let connection;

    try {
      const distributionId = Number(req.params.id);

      if (!Number.isInteger(distributionId) || distributionId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid distribution ID",
        });
      }

      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    D.DISTRIBUTION_ID,
                    FD.FOOD_NAME,
                    D.ALLOCATED_QUANTITY,
                    FD.UNIT,
                    D.DISTRIBUTION_STATUS,
                    R.RESTAURANT_NAME,
                    R.ADDRESS AS PICKUP_ADDRESS,
                    N.NGO_NAME,
                    N.ADDRESS AS DELIVERY_ADDRESS,
                    D.ASSIGNED_AT
                 FROM DISTRIBUTIONS D
                 JOIN VOLUNTEERS V
                    ON D.VOLUNTEER_ID = V.VOLUNTEER_ID
                 JOIN FOOD_REQUESTS FR
                    ON D.REQUEST_ID = FR.REQUEST_ID
                 JOIN FOOD_DONATIONS FD
                    ON FR.DONATION_ID = FD.DONATION_ID
                 JOIN RESTAURANTS R
                    ON FD.RESTAURANT_ID = R.RESTAURANT_ID
                 JOIN NGOS N
                    ON FR.NGO_ID = N.NGO_ID
                 WHERE D.DISTRIBUTION_ID = :distributionId
                 AND V.USER_ID = :userId`,
        {
          distributionId,
          userId: req.user.userId,
        },
      );

      res.json({
        success: true,
        delivery: result.rows,
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch delivery details",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// NGO DELIVERY LIST
// ==========================================

app.get(
  "/api/ngo/deliveries",
  authenticateToken,
  allowRoles("NGO"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    D.DISTRIBUTION_ID,
                    FR.REQUEST_ID,
                    FD.FOOD_NAME,
                    D.ALLOCATED_QUANTITY,
                    FD.UNIT,
                    D.DISTRIBUTION_STATUS,
                    VU.FULL_NAME,
                    D.ASSIGNED_AT,
                    D.COMPLETED_AT,
                    R.RESTAURANT_NAME,
                    R.ADDRESS
                 FROM DISTRIBUTIONS D
                 JOIN FOOD_REQUESTS FR
                    ON D.REQUEST_ID = FR.REQUEST_ID
                 JOIN NGOS N
                    ON FR.NGO_ID = N.NGO_ID
                 JOIN FOOD_DONATIONS FD
                    ON FR.DONATION_ID = FD.DONATION_ID
                 JOIN VOLUNTEERS V
                    ON D.VOLUNTEER_ID = V.VOLUNTEER_ID
                 JOIN USERS VU
                    ON V.USER_ID = VU.USER_ID
                 JOIN RESTAURANTS R
                    ON FD.RESTAURANT_ID = R.RESTAURANT_ID
                 WHERE N.USER_ID = :userId
                 ORDER BY D.ASSIGNED_AT DESC`,
        { userId: req.user.userId },
      );

      res.json({
        success: true,
        deliveries: result.rows,
      });
    } catch (error) {
      console.error("NGO Deliveries Error:", error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch NGO deliveries",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 23. NGO DELIVERY CONFIRMATION
// NGO ONLY
// ==========================================

app.put(
  "/api/ngo/deliveries/:id/confirm",
  authenticateToken,
  allowRoles("NGO"),
  async (req, res) => {
    let connection;

    try {
      const distributionId = Number(req.params.id);

      if (!Number.isInteger(distributionId) || distributionId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid distribution ID",
        });
      }

      connection = await getConnection();

      const result = await connection.execute(
        `SELECT D.DISTRIBUTION_STATUS
                 FROM DISTRIBUTIONS D
                 JOIN FOOD_REQUESTS FR
                    ON D.REQUEST_ID = FR.REQUEST_ID
                 JOIN NGOS N
                    ON FR.NGO_ID = N.NGO_ID
                 WHERE D.DISTRIBUTION_ID = :id
                 AND N.USER_ID = :userId
                 FOR UPDATE`,
        {
          id: distributionId,
          userId: req.user.userId,
        },
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Delivery not found",
        });
      }

      if (result.rows[0][0] !== "DELIVERED") {
        return res.status(400).json({
          success: false,
          message: "Volunteer must mark delivery as DELIVERED first",
        });
      }

      await connection.execute(
        `UPDATE DISTRIBUTIONS
                 SET DISTRIBUTION_STATUS = 'RECEIVED'
                 WHERE DISTRIBUTION_ID = :id`,
        { id: distributionId },
      );

      await connection.execute(
        `INSERT INTO DELIVERY_UPDATES
                (DISTRIBUTION_ID, UPDATED_BY, DELIVERY_STATUS, DESCRIPTION)
                VALUES
                (:id, :userId, 'RECEIVED', 'NGO confirmed food receipt')`,
        {
          id: distributionId,
          userId: req.user.userId,
        },
      );

      await connection.execute(
        `INSERT INTO AUDIT_LOGS
                (USER_ID, ACTION, TABLE_NAME, RECORD_ID, ACTION_TIME)
                VALUES
                (:userId, 'DELIVERY RECEIVED', 'DISTRIBUTIONS',
                 :id, CURRENT_TIMESTAMP)`,
        {
          userId: req.user.userId,
          id: distributionId,
        },
      );

      await connection.commit();

      res.json({
        success: true,
        message: "Food receipt confirmed successfully",
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to confirm delivery",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 24. VOLUNTEER LOCATION UPDATE
// VOLUNTEER ONLY
// ==========================================

app.post(
  "/api/volunteer/location",
  authenticateToken,
  allowRoles("VOLUNTEER"),
  async (req, res) => {
    let connection;

    try {
      const { distributionId, latitude, longitude } = req.body;

      const id = Number(distributionId);
      const lat = Number(latitude);
      const lng = Number(longitude);

      if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !Number.isFinite(lat) ||
        lat < -90 ||
        lat > 90 ||
        !Number.isFinite(lng) ||
        lng < -180 ||
        lng > 180
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid location details",
        });
      }

      connection = await getConnection();

      const delivery = await connection.execute(
        `SELECT D.DISTRIBUTION_STATUS
                 FROM DISTRIBUTIONS D
                 JOIN VOLUNTEERS V
                    ON D.VOLUNTEER_ID = V.VOLUNTEER_ID
                 WHERE D.DISTRIBUTION_ID = :id
                 AND V.USER_ID = :userId
                 FOR UPDATE`,
        {
          id,
          userId: req.user.userId,
        },
      );

      if (delivery.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Assigned delivery not found",
        });
      }

      if (!["PICKED_UP", "IN_TRANSIT"].includes(delivery.rows[0][0])) {
        return res.status(400).json({
          success: false,
          message: "Location updates are allowed only during active delivery",
        });
      }

      await connection.execute(
        `INSERT INTO DELIVERY_LOCATIONS
                (DISTRIBUTION_ID, VOLUNTEER_ID, LATITUDE, LONGITUDE)
                SELECT :id, VOLUNTEER_ID, :lat, :lng
                FROM VOLUNTEERS
                WHERE USER_ID = :userId`,
        {
          id,
          lat,
          lng,
          userId: req.user.userId,
        },
      );

      await connection.commit();

      res.json({
        success: true,
        message: "Volunteer location recorded successfully",
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to record location",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// 25. DELIVERY HISTORY
// ADMIN, NGO OR ASSIGNED VOLUNTEER
// ==========================================

app.get("/api/deliveries/:id/history", authenticateToken, async (req, res) => {
  let connection;

  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid distribution ID",
      });
    }

    connection = await getConnection();

    let accessQuery = "";
    let binds = { id };

    if (req.user.role === "NGO") {
      accessQuery = `
                    AND EXISTS (
                        SELECT 1
                        FROM FOOD_REQUESTS FR
                        JOIN NGOS N ON FR.NGO_ID = N.NGO_ID
                        WHERE FR.REQUEST_ID = D.REQUEST_ID
                        AND N.USER_ID = :userId
                    )`;

      binds.userId = req.user.userId;
    } else if (req.user.role === "VOLUNTEER") {
      accessQuery = `
                    AND EXISTS (
                        SELECT 1
                        FROM VOLUNTEERS V
                        WHERE V.VOLUNTEER_ID = D.VOLUNTEER_ID
                        AND V.USER_ID = :userId
                    )`;

      binds.userId = req.user.userId;
    } else if (req.user.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized",
      });
    }

    const result = await connection.execute(
      `SELECT
                    DU.UPDATE_ID,
                    DU.DELIVERY_STATUS,
                    DU.DESCRIPTION,
                    DU.UPDATED_AT,
                    U.FULL_NAME AS UPDATED_BY
                 FROM DELIVERY_UPDATES DU
                 JOIN USERS U
                    ON DU.UPDATED_BY = U.USER_ID
                 JOIN DISTRIBUTIONS D
                    ON DU.DISTRIBUTION_ID = D.DISTRIBUTION_ID
                 WHERE D.DISTRIBUTION_ID = :id
                 ${accessQuery}
                 ORDER BY DU.UPDATED_AT`,
      binds,
    );

    res.json({
      success: true,
      history: result.rows,
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch delivery history",
    });
  } finally {
    if (connection) await connection.close();
  }
});

// ==========================================
// ADMIN DASHBOARD OVERVIEW
// ==========================================

app.get(
  "/api/admin/overview",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const users = await connection.execute(`SELECT COUNT(*) FROM USERS`);

      const ngos = await connection.execute(`SELECT COUNT(*) FROM NGOS`);

      const restaurants = await connection.execute(
        `SELECT COUNT(*) FROM RESTAURANTS`,
      );

      const requests = await connection.execute(
        `SELECT COUNT(*) FROM FOOD_REQUESTS`,
      );

      res.json({
        success: true,
        stats: {
          totalUsers: Number(users.rows[0][0]),
          ngos: Number(ngos.rows[0][0]),
          restaurants: Number(restaurants.rows[0][0]),
          requests: Number(requests.rows[0][0]),
        },
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to load admin overview",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// ADMIN PARTNER VERIFICATION LIST
// ==========================================

app.get(
  "/api/admin/organizations",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      connection = await getConnection();

      const result = await connection.execute(
        `SELECT
                    'NGO' AS ORGANIZATION_TYPE,
                    N.NGO_ID,
                    N.USER_ID,
                    N.NGO_NAME,
                    U.FULL_NAME,
                    U.EMAIL,
                    N.ADDRESS,
                    N.CITY,
                    N.VERIFICATION_STATUS
                 FROM NGOS N
                 JOIN USERS U ON N.USER_ID = U.USER_ID

                 UNION ALL

                 SELECT
                    'RESTAURANT',
                    R.RESTAURANT_ID,
                    R.USER_ID,
                    R.RESTAURANT_NAME,
                    U.FULL_NAME,
                    U.EMAIL,
                    R.ADDRESS,
                    R.CITY,
                    R.VERIFICATION_STATUS
                 FROM RESTAURANTS R
                 JOIN USERS U ON R.USER_ID = U.USER_ID

                 ORDER BY 1, 2`,
      );

      res.json({
        success: true,
        organizations: result.rows,
      });
    } catch (error) {
      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to fetch organizations",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// ADMIN APPROVE / REJECT PARTNER
// ==========================================

app.patch(
  "/api/admin/organizations/:type/:id/status",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      const type = String(req.params.type).toUpperCase();
      const id = Number(req.params.id);
      const status = String(req.body.status).toUpperCase();

      const tables = {
        NGO: {
          table: "NGOS",
          idColumn: "NGO_ID",
        },
        RESTAURANT: {
          table: "RESTAURANTS",
          idColumn: "RESTAURANT_ID",
        },
      };

      if (
        !tables[type] ||
        !Number.isInteger(id) ||
        id <= 0 ||
        !["VERIFIED", "REJECTED"].includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid verification details",
        });
      }

      connection = await getConnection();

      const config = tables[type];

      const profile = await connection.execute(
        `SELECT USER_ID
                 FROM ${config.table}
                 WHERE ${config.idColumn} = :id
                 FOR UPDATE`,
        { id },
      );

      if (profile.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Organization not found",
        });
      }

      const userId = profile.rows[0][0];

      await connection.execute(
        `UPDATE ${config.table}
                 SET VERIFICATION_STATUS = :status
                 WHERE ${config.idColumn} = :id`,
        { status, id },
      );

      await connection.execute(
        `UPDATE USERS
                 SET ACCOUNT_STATUS = :accountStatus
                 WHERE USER_ID = :userId`,
        {
          accountStatus: status === "VERIFIED" ? "ACTIVE" : "BLOCKED",
          userId,
        },
      );

      await connection.commit();

      res.json({
        success: true,
        message: `${type} ${status.toLowerCase()} successfully`,
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to update verification",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);

// ==========================================
// ADMIN REJECT FOOD REQUEST
// ==========================================

app.put(
  "/api/requests/:id/reject",
  authenticateToken,
  allowRoles("ADMIN"),
  async (req, res) => {
    let connection;

    try {
      const requestId = Number(req.params.id);

      if (!Number.isInteger(requestId) || requestId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid request ID",
        });
      }

      connection = await getConnection();

      const result = await connection.execute(
        `UPDATE FOOD_REQUESTS
                 SET REQUEST_STATUS = 'REJECTED'
                 WHERE REQUEST_ID = :requestId
                 AND REQUEST_STATUS = 'PENDING'`,
        { requestId },
      );

      if (result.rowsAffected === 0) {
        return res.status(404).json({
          success: false,
          message: "Pending request not found",
        });
      }

      await connection.commit();

      res.json({
        success: true,
        message: "Food request rejected successfully",
      });
    } catch (error) {
      if (connection) await connection.rollback();

      console.error(error.message);

      res.status(500).json({
        success: false,
        message: "Unable to reject request",
      });
    } finally {
      if (connection) await connection.close();
    }
  },
);
// ==========================================
// START SERVER
// ==========================================

async function startServer() {
  let connection;

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env file");
    }

    connection = await getConnection();

    console.log("Oracle Database Connected Successfully!");

    await connection.close();
    connection = null;

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log("Food Rescue Backend is ready!");
    });
  } catch (error) {
    console.error("Server Startup Failed:", error.message);

    if (connection) {
      await connection.close();
    }

    process.exit(1);
  }
}

startServer();
