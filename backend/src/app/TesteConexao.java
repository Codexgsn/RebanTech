package app;

import dao.AnimalDAO;
import dao.UsuarioDAO;

public class TesteConexao {

    public static void main(String[] args) {
        try {
            UsuarioDAO usuarioDao = new UsuarioDAO();
            AnimalDAO animalDao = new AnimalDAO();

            int userId = usuarioDao.entrar("gustavo2", "123456");
            if (userId == -1) {
                userId = usuarioDao.cadastrar("gustavo2", "123456");
            }

            int animalId = animalDao.cadastrar(userId, "Mimosa", "BR-001", "Caprino", "Fêmea", "2024-03-15");
            System.out.println("Animal salvo ID: " + animalId);
            System.out.println("Lista: " + animalDao.listar(userId));

        } catch (Exception e) {
            System.out.println("Falha na conexão: " + e.getMessage());
            e.printStackTrace();
        }
    }
}