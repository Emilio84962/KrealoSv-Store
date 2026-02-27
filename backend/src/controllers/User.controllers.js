import prisma from '../config/prisma.js';
import bcrypt from 'bcrypt';


export const register = async (req, res, next) => {
    try {
        const { username, email, password} = req.body;

        //Validacion de campos requeridos
        if(!username || !email || !password ){
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son requeridos'
            });
        }




        //Verificar si el usuario existe
        const existingUser = await prisma.user.findUnique({
            where: {
                username,
                email
            }
        });

            if(existingUser){
                return res.status(400).json({
                    success: false,
                    message: 'El usuario ya existe'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            //Crear un nuevo usuario

            const user = await prisma.user.create({
                data:{
                    username,
                    email,
                    password: hashedPassword
                }
            })

            //Generar token JWT

            const token = jwt.sing({
               id: user.user_id
            }, process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRE}
    );

    res.status(201).json({
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
            id: user.user_id,
            username: user.username,
            email: user.email,
    

        }, token
    });




    } catch (error) {
        next(error);
    }
}
