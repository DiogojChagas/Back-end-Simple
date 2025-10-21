import express from "express";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET;

//Cadastro
router.post("/cadastro", async (req, res) => {
  try {
    const user = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(user.password, salt);

    const userDB = await prisma.user.create({
      data: {
        email: user.email,
        name: user.name,
        password: hashPassword,
      },
    });
    res.status(201).json(userDB);
  } catch {
    res.status(500).json("Erro no servidor");
  }
});

// Login

router.post("/login", async (req, res) => {
  try {
    const userInfo = req.body;
    // Busca no banco
    const user = await prisma.user.findUnique({
      where: { email: userInfo.email },
    });
    // Verifica se o ususario existe
    if (!user) {
      return res.status(404).json("Usuario nao encontrado");
    }
    //Verifica se a senha do banco bate com a digitada
    const isMatch = await bcrypt.compare(userInfo.password, user.password);
    if (!isMatch) {
      return res.status(400).json("Senha invalida");
    }

    // Gera o token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "1h" });
    res.status(200).json(token);
  } catch (error) {
    res.status(500).json("Erro no servidor");
  }
});

export default router;
