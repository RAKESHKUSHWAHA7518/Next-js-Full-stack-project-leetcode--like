"use server";
import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";



// export const onBoardUser = async () => {
//     try {
//         const user = await currentUser();

//         if (!user) {
//             return { success: false, error: "No authenticated user found" };
//         }

//         const { id, firstName, lastName, imageUrl, emailAddresses } = user;


//         const newUser = await db.user.upsert({
//             where: {
//                 clerkId: id
//             },
//             update: {
//                 firstName: firstName || null,
//                 lastName: lastName || null,
//                 imageUrl: imageUrl || null,
//                 email: emailAddresses[0]?.emailAddress || "",

//             },
//             create: {
//                 clerkId: id,
//                 firstName: firstName || null,
//                 lastName: lastName || null,
//                 imageUrl: imageUrl || null,
//                 email: emailAddresses[0]?.emailAddress || "",

//             }
//         });



//         return {
//             success: true,
//             user: newUser,
//             message: "User onboarded successfully"
//         };

//     } catch (error) {
//         console.error("❌ Error onboarding user:", error);
//         return {
//             success: false,
//             error: "Failed to onboard user"
//         };
//     }
// };


export const onBoardUser = async () => {
    try {
        const user = await currentUser();

        if (!user) {
            return { success: false, error: "No authenticated user found" };
        }

        // Destructure Clerk user data
        const { id: clerkId, firstName, lastName, imageUrl, emailAddresses } = user;
        const primaryEmail = emailAddresses[0]?.emailAddress;

        if (!primaryEmail) {
            return { success: false, error: "No email address found for this user" };
        }

        // 1. Look for an existing user by their email address
        const existingUser = await db.user.findUnique({
            where: { email: primaryEmail }
        });

        let dbUser;

        if (existingUser) {
            // 2. If the user exists (even from an old Clerk account), UPDATE their Clerk ID and info
            dbUser = await db.user.update({
                where: { email: primaryEmail },
                data: {
                    clerkId: clerkId, // This fixes the out-of-sync issue!
                    firstName: firstName || existingUser.firstName,
                    lastName: lastName || existingUser.lastName,
                    imageUrl: imageUrl || existingUser.imageUrl,
                }
            });
        } else {
            // 3. If the user doesn't exist at all, CREATE them safely
            dbUser = await db.user.create({
                data: {
                    clerkId: clerkId,
                    email: primaryEmail,
                    firstName: firstName || null,
                    lastName: lastName || null,
                    imageUrl: imageUrl || null,
                }
            });
        }

        return {
            success: true,
            user: dbUser,
            message: "User onboarded successfully"
        };

    } catch (error) {
        console.error("❌ Error onboarding user:", error);
        return {
            success: false,
            error: "Failed to onboard user"
        };
    }
};

// export const currentUserRole = async () => {
//     try {
//         const user = await currentUser();
//         console.log(user)
//         if (!user) {
//             return { success: false, error: "No authenticated user found" };
//         }

//         const { id } = user;
//         console.log(id)
//         const userRole = await db.user.findUnique({
//             where: {
//                 clerkId: id
//             },
//             select: {
//                 role: true
//             }
//         });
//         console.log(userRole)
//         return userRole.role;
//     } catch (error) {
//         console.error("❌ Error fetching user role:", error);
//         return { success: false, error: "Failed to fetch user role" };
//     }
// };


export const currentUserRole = async () => {
    try {
        const user = await currentUser();

        if (!user) return null;

        const userRole = await db.user.findUnique({
            where: { clerkId: user.id },
            select: { role: true }
        });

        // 🛡️ Safety check: If the DB is still creating the user, fallback to USER
        if (!userRole) {
            return "USER";
        }

        return userRole.role;
    } catch (error) {
        console.error("❌ Error fetching user role:", error);
        return "USER"; // Safe fallback
    }
};


// export const getCurrentUserData = async () => {
//     try {
//         const user = await currentUser();
//         const data = await db.user.findUnique({
//             where: {
//                 clerkId: user.id
//             },
//             include: {
//                 submissions: true,
//                 solvedProblems: true,
//                 playlists: true
//             }
//         })
//         return data;
//     } catch (error) {
//         console.error("❌ Error fetching user:", error);
//         return { success: false, error: "Failed to fetch user" };
//     }
// };


export const getCurrentUserData = async () => {
    try {
        const user = await currentUser();
        if (!user) return null;

        const data = await db.user.findUnique({
            where: { clerkId: user.id },
            include: {
                submissions: true,
                solvedProblems: true,
                playlists: true
            }
        });

        // 🛡️ Safety check: If data is null, return an empty template
        if (!data) {
            return {
                submissions: [],
                solvedProblems: [],
                playlists: [],
                role: "USER"
            };
        }

        return data;
    } catch (error) {
        console.error("❌ Error fetching user data:", error);
        return null;
    }
};



export const getCurrentUser = async () => {
    try {
        const user = await currentUser();
        if (!user) return null;

        const data = await db.user.findUnique({
            where: { clerkId: user.id },
            include: {
                submissions: true,
                solvedProblems: true,
                playlists: true
            }
        });

        // 🛡️ Safety check: If data is null, return an empty template
        if (!data) {
            return {
                submissions: [],
                solvedProblems: [],
                playlists: [],
                role: "USER"
            };
        }

        return data;
    } catch (error) {
        console.error("❌ Error fetching user data:", error);
        return null;
    }
};