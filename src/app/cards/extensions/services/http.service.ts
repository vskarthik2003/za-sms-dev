import { hubspot } from "@hubspot/ui-extensions";
import { HttpMethod } from "../enum/http";

class HttpWrapper {
  private headers: Record<string, string>;

  constructor() {
    this.headers = {
      Authorization: "",
    };
  }

  public async get(url: string) {
    try {
      const response = await hubspot.fetch(url, {
        method: HttpMethod.GET,
        headers: this.headers,
      });
      return await response.json();
    } catch (error: any) {
      throw error;
    }
  }

  public async post(url: string, payload?: any) {
    try {
      const response = await hubspot.fetch(url, {
        method: HttpMethod.POST,
        headers: this.headers,
        body: payload,
        timeout: 50000,
      });
      return await response.json();
    } catch (error: any) {
      throw error;
    }
  }

  public async patch(url: string, payload: any) {
    try {
      const response = await hubspot.fetch(url, {
        method: HttpMethod.PATCH,
        headers: this.headers,
        body: payload,
      });
      return await response.json();
    } catch (error: any) {
      throw error;
    }
  }

  public async delete(url: string) {
    try {
      const response = await hubspot.fetch(url, {
        method: HttpMethod.DELETE,
        headers: this.headers,
      });
      return await response.json();
    } catch (error: any) {
      throw error;
    }
  }
}

export default HttpWrapper;
