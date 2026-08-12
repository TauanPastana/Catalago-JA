from rest_framework.test import APITestCase
import json

class Status_okTest(APITestCase):
    def test_statusokBrand(self):
        resquest = self.client.get("/api/v1/marcas")
        self.assertEqual(resquest.status_code, 200)
    
    def test_statusokProducts(self):
        resquest = self.client.get("/api/v1/produtos")
        self.assertEqual(resquest.status_code, 200)

    def test_statusokCategory(self):
        resquest = self.client.get("/api/v1/categorias")
        self.assertEqual(resquest.status_code, 200)

    def test_statusokNewsProducts(self):
        resquest = self.client.get("/api/v1/produtos/novidades")
        self.assertEqual(resquest.status_code, 200)

    def test_statusokTypes(self):
        resquest = self.client.get("/api/v1/tipos")
        self.assertEqual(resquest.status_code, 200)



