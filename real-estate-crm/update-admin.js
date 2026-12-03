const mongoose = require("mongoose");
const User = require("/app/src/models/User");
const config = require("/app/src/config");

let input = "";

process.stdin.setEncoding("utf8");

process.stdin.on("data", chunk => input += chunk);

process.stdin.on("end", async () => {
    const password = input.replace(/\r?\n$/, "");

    try {
        if (password.length < 12) {
            throw new Error("Password must be at least 12 characters.");
        }

        await mongoose.connect(config.mongoUri);

        const admin = await User.findOne({ role: "admin" }).select("+password");

        if (!admin) throw new Error("No admin account found.");

        const duplicate = await User.findOne({
            email: "ayush@crm.local",
            _id: { $ne: admin._id }
        });

        if (duplicate) throw new Error("Email already belongs to another account.");

        admin.email = "ayush@crm.local";
        admin.password = password;
        admin.mustChangePassword = false;

        await admin.save();

        console.log("Admin credentials updated successfully.");
        console.log("Email: ayush@crm.local");
    } catch (error) {
        console.error("Update failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
});
