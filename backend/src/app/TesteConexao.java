package app;
import db.Conexao;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

public class TesteConexao {

    public static void main(String[] args) {
        String sql = "SELECT version(), current_database()";

        try (Connection conn = Conexao.conectar();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(sql)) {

            if (rs.next()) {
                System.out.println("Conectado ao Neon DB com sucesso!");
                System.out.println("Banco atual: " + rs.getString(2));
                System.out.println("Versão: " + rs.getString(1));
            }

        } catch (Exception e) {
            System.out.println("Falha na conexão: " + e.getMessage());
            e.printStackTrace();
        }
    }
}